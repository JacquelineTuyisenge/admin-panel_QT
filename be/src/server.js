const express = require('express');
const bodyParser = require('body-parser');
const userRoutes = require('./routes/users');

const app = express();
const PORT = 5000;

app.use(bodyParser.json());

// Routes
// app.use('/', (req, res) => {
//   res.send('Welcome to the User Management API');
// });

app.use('/users', userRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
