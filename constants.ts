import { Sale } from './types';

// Helper to generate random past dates
const getRandomDate = (start: Date, end: Date) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

const formatDate = (date: Date) => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
};

const sources = ['instagram', 'facebook', 'google_ads', 'comercial', 'email_list', 'tiktok'];
const mediums = ['stories', 'feed', 'cpc', 'bio', 'nicole', 'influencer_b'];
const campaigns = ['lancamento_out', 'evergreen', 'black_friday_antecipada', 'interno', 'recuperacao'];

const generateMockData = (count: number): Sale[] => {
  const data: Sale[] = [];
  const endDate = new Date('2025-10-30');
  const startDate = new Date('2025-10-01');

  for (let i = 0; i < count; i++) {
    const date = getRandomDate(startDate, endDate);
    const firstName = ['Danilo', 'Ana', 'Carlos', 'Beatriz', 'Eduardo', 'Fernanda', 'Gabriel', 'Helena'][Math.floor(Math.random() * 8)];
    const lastName = ['Silva', 'Rodrigues', 'Santos', 'Oliveira', 'Souza', 'Pereira', 'Lima', 'Ferreira'][Math.floor(Math.random() * 8)];
    
    data.push({
      "Data Compra": formatDate(date),
      "Nome": `${firstName.toUpperCase()} ${lastName.toUpperCase()}`,
      "Email": `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(Math.random() * 9999)}@gmail.com`,
      "Telefone": `+55 ${Math.floor(Math.random() * 89) + 10} 9${Math.floor(Math.random() * 8999) + 1000}-${Math.floor(Math.random() * 8999) + 1000}`,
      "Utm_source": sources[Math.floor(Math.random() * sources.length)],
      "Utm_medium": mediums[Math.floor(Math.random() * mediums.length)],
      "Utm_campaign": campaigns[Math.floor(Math.random() * campaigns.length)],
      "Utm_term": "",
      "Utm_content": Math.random() > 0.5 ? "video_review" : "banner_estatico"
    });
  }
  
  // Add the specific example from the user to ensure exact match logic works
  data.push({
    "Data Compra": "27/10/2025 21:46:08",
    "Nome": "DANILO RODRIGUES SOARES",
    "Email": "danilor.3522@gmail.com",
    "Telefone": "+55 41 98809-6236",
    "Utm_source": "comercial",
    "Utm_campaign": "interno",
    "Utm_medium": "nicole",
    "Utm_term": "",
    "Utm_content": "interno"
  });

  return data.sort((a, b) => {
    // Basic sort helper for the initial list
    const dateA = parseDateString(a["Data Compra"]);
    const dateB = parseDateString(b["Data Compra"]);
    return dateB.getTime() - dateA.getTime();
  });
};

// Robust date parser for various CSV formats
export const parseDateString = (dateStr: string): Date => {
  if (!dateStr) return new Date();

  // Clean string
  const cleanStr = dateStr.trim();
  
  // Try ISO format first (YYYY-MM-DD)
  if (cleanStr.match(/^\d{4}-\d{2}-\d{2}/)) {
      const d = new Date(cleanStr);
      if (!isNaN(d.getTime())) return d;
  }

  // Try BR/EU format (DD/MM/YYYY)
  // Regex to capture parts. Supports / or - or .
  const parts = cleanStr.match(/(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
  
  if (parts) {
      const day = parseInt(parts[1], 10);
      const month = parseInt(parts[2], 10) - 1; // Month is 0-indexed
      let year = parseInt(parts[3], 10);
      
      // Handle 2 digit years
      if (year < 100) year += 2000;
      
      const hour = parts[4] ? parseInt(parts[4], 10) : 0;
      const minute = parts[5] ? parseInt(parts[5], 10) : 0;
      const second = parts[6] ? parseInt(parts[6], 10) : 0;
      
      const d = new Date(year, month, day, hour, minute, second);
      if (!isNaN(d.getTime())) return d;
  }

  // Fallback to default browser parsing
  const fallback = new Date(cleanStr);
  return isNaN(fallback.getTime()) ? new Date() : fallback;
};

export const MOCK_SALES_DATA = generateMockData(150);