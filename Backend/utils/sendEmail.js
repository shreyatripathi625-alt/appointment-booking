const sendEmail = async ({ to, toName, subject, html }) => {
  if (!process.env.BREVO_API_KEY || !process.env.EMAIL_FROM) {
    console.error('Email skipped: BREVO_API_KEY or EMAIL_FROM missing in env');
    return false;
  }

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: process.env.EMAIL_FROM_NAME || 'MediBook',
          email: process.env.EMAIL_FROM,
        },
        to: [{ email: to, name: toName }],
        subject,
        htmlContent: html,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Email failed:', res.status, errText);
      return false;
    }
    return true;
  } catch (err) {
   
    console.error('Email error:', err.message);
    return false;
  }
};

module.exports = sendEmail;