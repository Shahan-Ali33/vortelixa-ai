import emailjs from '@emailjs/browser';

// Initialize EmailJS with your public key from environment variables
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "";
const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || "";
const EMAILJS_CONTACT_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_CONTACT_TEMPLATE_ID || "";
const EMAILJS_LEAD_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_LEAD_TEMPLATE_ID || "";

// Initialize EmailJS
export const initEmailJS = () => {
  if (EMAILJS_PUBLIC_KEY) {
    emailjs.init(EMAILJS_PUBLIC_KEY);
  }
};

// Send contact form email
export const sendContactEmail = async (data: {
  name: string;
  whatsapp: string;
  email: string;
  message: string;
}) => {
  // Check if all required config is present
  if (!EMAILJS_PUBLIC_KEY || !EMAILJS_SERVICE_ID || !EMAILJS_CONTACT_TEMPLATE_ID) {
    console.error('EmailJS configuration missing - check your .env file');
    return { success: false, message: 'Email service not configured. Please check your environment variables.' };
  }

  try {
    const result = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_CONTACT_TEMPLATE_ID,
      data
    );
    console.log('Email sent successfully:', result.text);
    return { success: true, message: 'Message sent successfully!' };
  } catch (error: any) {
    console.error('Error sending email:', error.text || error.message);
    return { success: false, message: 'Failed to send message. Please try again later.' };
  }
};

// Send lead form email
export const sendLeadEmail = async (data: {
  name: string;
  company: string;
  email: string;
  whatsapp: string;
  country: string;
  service: string;
  pkg: string;
  budget: string;
  timeline: string;
  description: string;
  features: string;
  notes: string;
}) => {
  // Check if all required config is present
  if (!EMAILJS_PUBLIC_KEY || !EMAILJS_SERVICE_ID || !EMAILJS_LEAD_TEMPLATE_ID) {
    console.error('EmailJS configuration missing - check your .env file');
    return { success: false, message: 'Email service not configured. Please check your environment variables.' };
  }

  try {
    const result = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_LEAD_TEMPLATE_ID,
      data
    );
    console.log('Lead email sent successfully:', result.text);
    return { success: true, message: 'Request submitted successfully!' };
  } catch (error: any) {
    console.error('Error sending lead email:', error.text || error.message);
    return { success: false, message: 'Failed to submit request. Please try again later.' };
  }
};
