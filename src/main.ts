import axios from 'axios'

// Instância central do axios usada em toda a aplicação.
// A URL padrão aponta para a API FastAPI do chatbot de suporte do Spotify.
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/',
  headers: {
    'Content-Type': 'application/json',
  },
})

export default api
