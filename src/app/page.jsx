"use client";
import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import 'bootstrap/dist/css/bootstrap.min.css';
import { createClient } from '@supabase/supabase-js';

// Configuração do cliente Supabase
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function OficinaPresenca() {
  const [registros, setRegistros] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Dados da Oficina (Cabeçalho)
  const [dadosOficina, setDadosOficina] = useState({
    nome_oficina: '',
    data: new Date().toISOString().split('T')[0],
    horario: '',
    instrutor: ''
  });

  // Dados do Aluno (Formulário)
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

  useEffect(() => { 
    carregarPresencas(); 
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...dadosOficina,
      ...aluno
    };

    const { error } = await supabase.from('presenca_oficinas').insert([payload]);

    if (!error) {
      alert("Presença confirmada com sucesso!");
      // Limpa apenas os campos do aluno para o próximo da fila preencher
      setAluno({ nome_aluno: '', email_aluno: '', telefone_aluno: '' });
      carregarPresencas();
    } else {
      console.error(error);
      alert("Erro ao salvar presença. Verifique o console.");
    }
    setLoading(false);
  };

  const gerarListaPDF = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(16);
    doc.text(`Lista de Presença: ${dadosOficina.nome_oficina || 'Oficina'}`, 14, 15);
    doc.setFontSize(10);
    doc.text(`Instrutor: ${dadosOficina.instrutor} | Data: ${dadosOficina.data}`, 14, 22);

    // Filtra para o PDF apenas quem se inscreveu na oficina atual digitada no topo
    const listaFiltrada = registros.filter(r => r.nome_oficina === dadosOficina.nome_oficina);

    autoTable(doc, {
      startY: 30,
      head: [['Nome do Aluno', 'E-mail', 'Telefone']],
      body: listaFiltrada.map(r => [r.nome_aluno, r.email_aluno, r.telefone_aluno]),
      headStyles: { fillColor: [0, 123, 255] }
    });

    doc.save(`presenca-${dadosOficina.nome_oficina || 'oficina'}.pdf`);
  };

  return (
    <div className="container py-4">
      <header className="text-center mb-5">
        <h2 className="fw-bold text-primary">SISTEMA DE PRESENÇA</h2>
        <div className="badge bg-primary px-3 shadow-sm">Oficinas Arte Mãos e Flores</div>
      </header>

      <div className="row g-4">
        {/* LADO ESQUERDO: CONFIGURAÇÃO DA OFICINA */}
        <div className="col-md-5">
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-header bg-dark text-white fw-bold">1. DADOS DA OFICINA</div>
            <div className="card-body bg-light">
              <div className="mb-3">
                <label className="small fw-bold text-muted">Nome da Oficina</label>
                <input type="text" className="form-control shadow-sm" placeholder="Ex: Oficina de Macramê"
                  value={dadosOficina.nome_oficina} onChange={e => setDadosOficina({...dadosOficina, nome_oficina: e.target.value})} />
              </div>
              <div className="row">
                <div className="col-6 mb-3">
                  <label className="small fw-bold text-muted">Data</label>
                  <input type="date" className="form-control shadow-sm" 
                    value={dadosOficina.data} onChange={e => setDadosOficina({...dadosOficina, data: e.target.value})} />
                </div>
                <div className="col-6 mb-3">
                  <label className="small fw-bold text-muted">Horário</label>
                  <input type="time" className="form-control shadow-sm" 
                    value={dadosOficina.horario} onChange={e => setDadosOficina({...dadosOficina, horario: e.target.value})} />
                </div>
              </div>
              <div className="mb-2">
                <label className="small fw-bold text-muted">Ministrado por:</label>
                <input type="text" className="form-control shadow-sm" placeholder="Nome do instrutor"
                  value={dadosOficina.instrutor} onChange={e => setDadosOficina({...dadosOficina, instrutor: e.target.value})} />
              </div>
            </div>
          </div>
          
          <button onClick={gerarListaPDF} className="btn btn-dark w-100 fw-bold py-2 shadow-sm">
            🖨️ BAIXAR LISTA EM PDF
          </button>
        </div>

        {/* LADO DIREITO: FORMULÁRIO DO ALUNO */}
        <div className="col-md-7">
          <div className="card shadow border-0">
            <div className="card-header bg-primary text-white fw-bold text-center">2. REGISTRO DE PARTICIPANTE</div>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="fw-bold small">Nome Completo</label>
                  <input type="text" className="form-control form-control-lg border-primary" required
                    placeholder="Digite seu nome..."
                    value={aluno.nome_aluno} onChange={e => setAluno({...aluno, nome_aluno: e.target.value})} />
                </div>
                <div className="mb-3">
                  <label className="fw-bold small">E-mail</label>
                  <input type="email" className="form-control" required
                    placeholder="exemplo@email.com"
                    value={aluno.email_aluno} onChange={e => setAluno({...aluno, email_aluno: e.target.value})} />
                </div>
                <div className="mb-4">
                  <label className="fw-bold small">Telefone / WhatsApp</label>
                  <input type="text" className="form-control" placeholder="(31) 98888-7777" required
                    value={aluno.telefone_aluno} onChange={e => setAluno({...aluno, telefone_aluno: e.target.value})} />
                </div>
                <button type="submit" disabled={loading || !dadosOficina.nome_oficina} 
                  className="btn btn-primary btn-lg w-100 fw-bold shadow">
                  {loading ? 'Salvando...' : 'CONFIRMAR MINHA PRESENÇA'}
                </button>
                {!dadosOficina.nome_oficina && (
                  <div className="alert alert-warning mt-3 p-2 small text-center">
                    ⚠️ Defina o nome da oficina no quadro ao lado primeiro.
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* LISTA DE ÚLTIMOS INSCRITOS */}
          <div className="mt-4">
            <h6 className="fw-bold text-secondary px-2">Participantes Recentes:</h6>
            <div className="list-group shadow-sm">
              {registros.slice(0, 3).map(r => (
                <div key={r.id} className="list-group-item d-flex justify-content-between align-items-center py-2">
                  <div className="small">
                    <span className="fw-bold d-block text-dark">{r.nome_aluno}</span>
                    <span className="text-muted" style={{fontSize: '0.75rem'}}>{r.nome_oficina}</span>
                  </div>
                  <span className="badge bg-light text-primary border">{r.horario}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}