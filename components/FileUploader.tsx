import React, { useState } from 'react';
import { UploadCloud, FileType, AlertCircle, CheckCircle } from 'lucide-react';
import Papa from 'papaparse';
import { Sale } from '../types';

interface FileUploaderProps {
  onDataLoaded: (data: Sale[]) => void;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onDataLoaded }) => {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Helper to find a value in a row using multiple possible keys (fuzzy match)
  const getValue = (row: any, candidates: string[]): string => {
    const keys = Object.keys(row);
    
    for (const candidate of candidates) {
      // 1. Exact match
      if (row[candidate] !== undefined) return String(row[candidate]).trim();
      
      // 2. Case insensitive match & Trim
      const foundKey = keys.find(k => 
        k.toLowerCase().trim() === candidate.toLowerCase() || 
        k.toLowerCase().replace(/_/g, ' ').trim() === candidate.toLowerCase().replace(/_/g, ' ')
      );
      if (foundKey) return String(row[foundKey]).trim();
    }
    return "";
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setLoading(true);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      encoding: "UTF-8", // Try UTF-8 first
      transformHeader: (h) => h.trim().replace(/^\ufeff/, ''), // Remove BOM and trim
      complete: (results) => {
        try {
          const parsedData = results.data as any[];
          
          if (parsedData.length === 0) {
             throw new Error("O arquivo parece estar vazio.");
          }

          // Smart Mapping
          const normalizedData: Sale[] = parsedData.map(row => {
            // Mapping Logic: Try multiple variations for each field
            return {
              "Data Compra": getValue(row, ["Data Compra", "Data da Compra", "data_compra", "Date", "Data", "Criado em"]),
              "Nome": getValue(row, ["Nome", "Nome do Cliente", "name", "client_name", "Cliente"]),
              "Email": getValue(row, ["Email", "E-mail", "email_cliente", "User Email"]),
              "Telefone": getValue(row, ["Telefone", "Celular", "Whatsapp", "phone", "Tel"]),
              "Utm_source": getValue(row, ["Utm_source", "utm source", "src", "source", "origem"]),
              "Utm_campaign": getValue(row, ["Utm_campaign", "utm campaign", "campaign", "campanha"]),
              "Utm_medium": getValue(row, ["Utm_medium", "utm medium", "medium", "midia"]),
              "Utm_term": getValue(row, ["Utm_term", "utm term", "term"]),
              "Utm_content": getValue(row, ["Utm_content", "utm content", "content", "conteudo"])
            };
          }).filter(item => {
             // Filter out rows that don't have at least a date or a name to prevent ghost rows
             return item["Data Compra"] !== "" || item["Nome"] !== "";
          });

          if (normalizedData.length > 0) {
            onDataLoaded(normalizedData);
          } else {
            throw new Error("Não foi possível identificar as colunas. Verifique se o cabeçalho possui 'Data Compra', 'Nome', 'Utm_source', etc.");
          }
        } catch (err: any) {
          console.error(err);
          setError(err.message || "Erro ao processar o arquivo.");
        } finally {
          setLoading(false);
        }
      },
      error: (error) => {
        console.error("Erro CSV:", error);
        setError("Erro ao ler o arquivo CSV. Verifique o formato.");
        setLoading(false);
      }
    });
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mb-6">
      <div className={`border-2 border-dashed rounded-lg p-8 flex flex-col items-center justify-center transition-colors relative ${
        error ? 'border-red-200 bg-red-50' : 'border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50'
      }`}>
        <input 
          type="file" 
          accept=".csv,.txt"
          onChange={handleFileUpload}
          disabled={loading}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        />
        
        {loading ? (
           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-4"></div>
        ) : (
           <div className={`p-3 rounded-full shadow-sm mb-4 ${error ? 'bg-red-100' : 'bg-white'}`}>
             {error ? <AlertCircle className="h-8 w-8 text-red-600" /> : <UploadCloud className="h-8 w-8 text-indigo-600" />}
           </div>
        )}

        <h3 className="text-lg font-semibold text-slate-800 mb-1">
            {loading ? 'Processando...' : 'Upload da Planilha de Vendas'}
        </h3>
        
        <p className="text-sm text-slate-500 text-center max-w-sm mb-4">
          {error ? (
            <span className="text-red-600 font-medium">{error}</span>
          ) : (
            "Arraste seu arquivo CSV ou clique para selecionar. O sistema detecta colunas automaticamente."
          )}
        </p>

        {!error && !loading && (
          <div className="flex items-center space-x-2 text-xs text-slate-400 bg-white px-3 py-1.5 rounded-md border border-slate-100">
            <FileType size={14} />
            <span>Suporta CSV do Hotmart, Kiwify, Eduzz, Excel</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileUploader;