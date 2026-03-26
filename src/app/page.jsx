"use client";
import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import 'bootstrap/dist/css/bootstrap.min.css';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

export default function OficinaPresenca() {
  const [registros, setRegistros] = useState([]);
  const [loading, setLoading] = useState(false);
  
  const [dadosOficina, setDadosOficina] = useState({
    nome_oficina: '',
    descricao: '', // Nova coluna
    data: new Date().toISOString().split('T')[0],
    horario_inicio: '', // Ajustado
    horario_fim: '',    // Ajustado
    instrutor: ''
  });

  const [aluno, setAluno] = useState({
    nome_aluno: '',
    email_aluno: '',
    telefone_aluno: ''
  });

  const carregarPresencas = async () => {
    const { data, error } = await supabase
      .from('presenca_oficinas')
      .select('*')
      .order('id', { ascending: false });
    if (!error && data) setRegistros(data);
  };

  useEffect(() => { carregarPresencas(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = { ...dadosOficina, ...aluno };

    const { error } = await supabase.from('presenca_oficinas').insert([payload]);

    if (!error) {
      alert("Presença confirmada!");
      setAluno({ nome_aluno: '', email_aluno: '', telefone_aluno: '' });
      carregarPresencas();
    } else {
      console.error(error);
      alert("Erro ao salvar. Verifique se as colunas no Supabase estão corretas.");
    }
    setLoading(false);
  };

  const gerarListaPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`Lista de Presença: ${dadosOficina.nome_oficina}`, 14, 15);
    
    doc.setFontSize(10);
    doc.text(`Instrutor(es): ${dadosOficina.instrutor}`, 14, 22);
    doc.text(`Data: ${dadosOficina.data} | Horário: ${dadosOficina.horario_inicio} às ${dadosOficina.horario_fim}`, 14, 27);
    
    // Adiciona a descrição no PDF se existir
    if(dadosOficina.descricao) {
        doc.setFontSize(9);
        doc.text(`Descrição: ${dadosOficina.descricao}`, 14, 33, { maxWidth: 180 });
    }

    const listaFiltrada = registros.filter(r => r.nome_oficina === dadosOficina.nome_oficina);

    autoTable(doc, {
      startY: dadosOficina.descricao ? 40 : 35,
      head: [['Nome do Aluno', 'E-mail', 'Telefone']],
      body: listaFiltrada.map(r => [r.nome_aluno, r.email_aluno, r.telefone_aluno]),
      headStyles: { fillColor: [0, 123, 255] }
    });

    doc.save(`lista-${dadosOficina.nome_oficina}.pdf`);
  };

  return (
    <div className="container py-4">
      <header className="text-center mb-4">
        <h2 className="fw-bold text-primary">GESTÃO DE OFICINAS</h2>
        <div className="badge bg-primary px-3 shadow-sm">Arte Mãos e Flores</div>
      </header>

      <div className="row g-4">
        {/* CONFIGURAÇÃO DA OFICINA */}
        <div className="col-md-5">
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-header bg-dark text-white fw-bold">1. INFO DA OFICINA</div>
            <div className="card-body bg-light small">
              <div className="mb-2">
                <label className="fw-bold">Nome da Oficina</label>
                <input type="text" className="form-control form-control-sm" 
                  value={dadosOficina.nome_oficina} onChange={e => setDadosOficina({...dadosOficina, nome_oficina: e.target.value})} />
              </div>
              <div className="mb-2">
                <label className="fw-bold">Descrição / Objetivo</label>
                <textarea className="form-control form-control-sm" rows="2"
                  value={dadosOficina.descricao} onChange={e => setDadosOficina({...dadosOficina, descricao: e.target.value})} />
              </div>
              <div className="row g-2 mb-2">
                <div className="col-6">
                    <label className="fw-bold">Início</label>
                    <input type="time" className="form-control form-control-sm" 
                        value={dadosOficina.horario_inicio} onChange={e => setDadosOficina({...dadosOficina, horario_inicio: e.target.value})} />
                </div>
                <div className="col-6">
                    <label className="fw-bold">Fim</label>
                    <input type="time" className="form-control form-control-sm" 
                        value={dadosOficina.horario_fim} onChange={e => setDadosOficina({...dadosOficina, horario_fim: e.target.value})} />
                </div>
              </div>
              <div className="mb-2">
                <label className="fw-bold">Palestrante(s)</label>
                <input type="text" className="form-control form-control-sm" placeholder="Ex: Bruno, Maria..."
                  value={dadosOficina.instrutor} onChange={e => setDadosOficina({...dadosOficina, instrutor: e.target.value})} />
              </div>
            </div>
          </div>
          <button onClick={gerarListaPDF} className="btn btn-dark w-100 fw-bold shadow-sm">🖨️ GERAR LISTA EM PDF</button>
        </div>

        {/* FORMULÁRIO DO ALUNO */}
        <div className="col-md-7">
          <div className="card shadow border-0">
            <div className="card-header bg-primary text-white fw-bold text-center">2. FICHA DE PRESENÇA</div>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="fw-bold small">Seu Nome Completo</label>
                  <input type="text" className="form-control form-control-lg border-primary" required
                    value={aluno.nome_aluno} onChange={e => setAluno({...aluno, nome_aluno: e.target.value})} />
                </div>
                <div className="mb-3">
                  <label className="fw-bold small">E-mail</label>
                  <input type="email" className="form-control" required
                    value={aluno.email_aluno} onChange={e => setAluno({...aluno, email_aluno: e.target.value})} />
                </div>
                <div className="mb-4">
                  <label className="fw-bold small">WhatsApp</label>
                  <input type="text" className="form-control" placeholder="(00) 00000-0000" required
                    value={aluno.telefone_aluno} onChange={e => setAluno({...aluno, telefone_aluno: e.target.value})} />
                </div>
                <button type="submit" disabled={loading || !dadosOficina.nome_oficina} 
                  className="btn btn-primary btn-lg w-100 fw-bold shadow">
                  {loading ? 'Salvando...' : 'CONFIRMAR PRESENÇA'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}