const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();

// CORS engellerini tamamen aşmak için güvenli köprü ayarı
app.use(cors());
app.use(express.json());

const API_BASE = "https://v3.football.api-sports.io";

// 1. ROUTE: DÜNYADAKİ BUGÜN OYNANAN TÜM MAÇLARI ÇEKME
app.get('/api/matches', async (req, res) => {
    const apiKey = req.headers['x-auth-token'];
    if (!apiKey) {
        return res.status(400).json({ error: 'Kanka API Key girilmeyi unutuldu!' });
    }

    try {
        // Bugünün tarihini sunucu saatine göre YYYY-MM-DD formatında dinamik alıyoruz
        const today = new Date().toISOString().split('T')[0];
        
        console.log(`[PredictX] ${today} tarihi için tüm dünya maçları isteniyor...`);

        const response = await axios.get(`${API_BASE}/fixtures`, {
            params: { date: today },
            headers: { 'x-apisports-key': apiKey }
        });

        res.json(response.data);
    } catch (error) {
        console.error("Maç çekme hatası:", error.message);
        res.status(500).json({ error: 'API-Football sunucusundan canlı maçlar alınamadı.' });
    }
});

// 2. ROUTE: SEÇİLEN MAÇIN LİGİNE AİT ANLIK PUAN DURUMUNU ÇEKME
app.get('/api/standings/:leagueId/:season', async (req, res) => {
    const apiKey = req.headers['x-auth-token'];
    const { leagueId, season } = req.params;

    if (!apiKey) {
        return res.status(400).json({ error: 'Kanka API Key eksik!' });
    }

    try {
        console.log(`[PredictX] Lig ID: ${leagueId} | Sezon: ${season} için puan durumu çekiliyor...`);

        const response = await axios.get(`${API_BASE}/standings`, {
            params: { league: leagueId, season: season },
            headers: { 'x-apisports-key': apiKey }
        });

        res.json(response.data);
    } catch (error) {
        console.error("Puan durumu çekme hatası:", error.message);
        res.status(500).json({ error: 'Lig tablosu veritabanından işlenemedi.' });
    }
});

// Render sunucu port ayarı
const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
    console.log(`🚀 PredictX Ultra-Motoru ${PORT} portunda kesintisiz yayında kanka!`);
});
