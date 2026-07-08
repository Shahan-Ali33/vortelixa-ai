# EmailJS Setup Guide

This guide will help you set up EmailJS to work with the forms on your Vortelixa Ai website.

## Step 1: Create an EmailJS Account
1. Go to [https://www.emailjs.com/](https://www.emailjs.com/) and sign up for a free account
2. Verify your email address

## Step 2: Add an Email Service
1. Log in to EmailJS and go to **Email Services**
2. Click **Add New Service**
3. Choose **Gmail** (or your preferred email provider)
4. Click **Connect Account** and follow the OAuth steps to connect your Gmail account (vortelixaai@gmail.com)
5. Once connected, click **Create Service**
6. Copy the **Service ID** - you'll need this later

## Step 3: Create Email Templates

### Template 1: Contact Form
1. Go to **Email Templates** and click **Create New Template**
2. Set the template name to "Contact Form"
3. Use the following template content:

**Subject:** New Contact Form Submission from {{name}}

**Body:**
```
Hello,

You have a new contact form submission!

Name: {{name}}
WhatsApp: {{whatsapp}}
Email: {{email}}
Message: {{message}}

Best regards,
Vortelixa Ai Website
```

4. Click **Save**
5. Copy the **Template ID** - you'll need this later

### Template 2: Lead Form
1. Go to **Email Templates** and click **Create New Template**
2. Set the template name to "Lead Form"
3. Use the following template content:

**Subject:** New Project Inquiry from {{name}}

**Body:**
```
Hello,

You have a new project inquiry!

About You:
- Name: {{name}}
- Company: {{company}}
- Email: {{email}}
- WhatsApp: {{whatsapp}}
- Country: {{country}}

Service: {{service}}
Package: {{pkg}}

Project Details:
- Budget: {{budget}}
- Timeline: {{timeline}}
- Description: {{description}}
- Features Required: {{features}}
- Additional Notes: {{notes}}

Best regards,
Vortelixa Ai Website
```

4. Click **Save**
5. Copy the **Template ID** - you'll need this later

## Step 4: Get Your Public Key
1. Go to your EmailJS **Account** page
2. Under **API Keys**, copy your **Public Key**

## Step 5: Configure the Website
1. Open the file `.env` in the root directory
2. Replace the placeholder values with your actual credentials from EmailJS:

```env
VITE_EMAILJS_PUBLIC_KEY=your_actual_public_key_here
VITE_EMAILJS_SERVICE_ID=your_actual_service_id_here
VITE_EMAILJS_CONTACT_TEMPLATE_ID=your_contact_form_template_id_here
VITE_EMAILJS_LEAD_TEMPLATE_ID=your_lead_form_template_id_here
```


## Step 6: Test the Forms
1. Start your development server (npm run dev)
2. Fill out both forms and submit them
3. Check your Gmail account (vortelixaai@gmail.com) to verify you received the emails

## Troubleshooting
- If emails aren't sending, double-check all your IDs and Public Key are correct
- Make sure your email service is properly connected in EmailJS
- Check the browser console for any error messages

## Security Notes
- Never commit your EmailJS keys to version control if you're working in a public repository
- The Public Key is safe to use in client-side code
```