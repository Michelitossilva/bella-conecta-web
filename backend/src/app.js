const express = require('express');
const cors = require('cors');

const clientesRoutes = require('./routes/clientes.routes');
const servicosRoutes = require('./routes/servicos.routes');
const profissionaisRoutes = require('./routes/profissionais.routes');
const agendamentosRoutes = require('./routes/agendamentos.routes');
const authRoutes = require('./routes/auth.routes');
const dashboardRoutes = require('./routes/dashboard.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    mensagem: 'API Bella Conecta funcionando corretamente!',
    status: 'online',
    banco: 'conectado'
  });
});

app.use('/api/clientes', clientesRoutes);

app.use('/api/servicos', servicosRoutes);

app.use('/api/profissionais', profissionaisRoutes);

app.use('/api/agendamentos', agendamentosRoutes);

app.use('/api/auth', authRoutes);

app.use('/api/dashboard', dashboardRoutes);

module.exports = app;
