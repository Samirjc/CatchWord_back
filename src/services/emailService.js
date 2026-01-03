import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

export const enviarEmailConvite = async (email, nome, token, role) => {
  const linkCadastro = `${FRONTEND_URL}/completar-cadastro?token=${token}`;
  
  const tipoUsuario = role === 'PROFESSOR' ? 'professor(a)' : 'aluno(a)';

  const mailOptions = {
    from: process.env.SMTP_FROM || '"Catch Word" <noreply@catchword.com>',
    to: email,
    subject: 'Complete seu cadastro - Catch Word',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background-color: #4F46E5;
            color: white;
            padding: 20px;
            text-align: center;
            border-radius: 8px 8px 0 0;
          }
          .content {
            background-color: #f9fafb;
            padding: 30px;
            border-radius: 0 0 8px 8px;
          }
          .button {
            display: inline-block;
            background-color: #4F46E5;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 6px;
            margin: 20px 0;
          }
          .button:hover {
            background-color: #4338CA;
          }
          .footer {
            text-align: center;
            margin-top: 20px;
            color: #6b7280;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎮 Catch Word</h1>
          </div>
          <div class="content">
            <h2>Olá, ${nome}!</h2>
            <p>Você foi convidado(a) para fazer parte da plataforma <strong>Catch Word</strong> como <strong>${tipoUsuario}</strong>.</p>
            <p>Para completar seu cadastro e definir sua senha, clique no botão abaixo:</p>
            <p style="text-align: center;">
              <a href="${linkCadastro}" class="button">Completar Cadastro</a>
            </p>
            <p>Ou copie e cole o link abaixo no seu navegador:</p>
            <p style="word-break: break-all; background-color: #e5e7eb; padding: 10px; border-radius: 4px;">
              ${linkCadastro}
            </p>
            <p><strong>Atenção:</strong> Este link expira em 48 horas.</p>
          </div>
          <div class="footer">
            <p>Este email foi enviado automaticamente. Por favor, não responda.</p>
            <p>© ${new Date().getFullYear()} Catch Word. Todos os direitos reservados.</p>
          </div>
        </div>
      </body>
      </html>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('Email enviado:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Erro ao enviar email:', error);
    throw error;
  }
};

export const enviarEmailReenvioConvite = async (email, nome, token, role) => {
  return enviarEmailConvite(email, nome, token, role);
};
