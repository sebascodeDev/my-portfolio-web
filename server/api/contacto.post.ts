import { createError, defineEventHandler, readBody } from 'h3'
import { Resend } from 'resend'

type ContactRequest = Record<string, unknown>

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
})[character]!)

const brandedEmail = (title: string, preview: string, content: string) => `
    <!doctype html>
    <html lang="es">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="margin:0;padding:0;background-color:#f4f6f9;color:#09284b;font-family:Arial,Helvetica,sans-serif;">
            <span style="display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;overflow:hidden;">${preview}</span>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#f4f6f9" style="width:100%;background-color:#f4f6f9;">
                <tr>
                    <td align="center" style="padding:32px 16px;">
                        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" bgcolor="#ffffff" style="width:100%;max-width:600px;background-color:#ffffff;border:1px solid #e4e9f0;border-radius:16px;overflow:hidden;">
                            <tr>
                                <td style="padding:28px 32px;background-color:#09284b;border-top:5px solid #f48106;">
                                    <p style="margin:0 0 10px;color:#f48106;font-size:12px;font-weight:700;letter-spacing:2px;">SEVCODE</p>
                                    <h1 style="margin:0;color:#ffffff;font-size:24px;line-height:1.3;font-weight:700;">${title}</h1>
                                </td>
                            </tr>
                            <tr>
                                <td style="padding:32px;color:#09284b;font-size:15px;line-height:1.65;">
                                    ${content}
                                </td>
                            </tr>
                            <tr>
                                <td style="padding:18px 32px;background-color:#f4f6f9;border-top:1px solid #e4e9f0;color:#5a6b85;font-size:12px;line-height:1.5;">
                                    Desarrollo web a medida · <a href="https://www.sevcode.dev" style="color:#09284b;font-weight:700;text-decoration:none;">sevcode.dev</a>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>
            </table>
        </body>
    </html>
`

export default defineEventHandler(async (event) => {
    const body = await readBody<unknown>(event)
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw createError({ statusCode: 400, statusMessage: 'El cuerpo de la solicitud no es válido.' })
    }

    const request = body as ContactRequest
    const name = typeof request.name === 'string' ? request.name.trim() : ''
    const email = typeof request.email === 'string' ? request.email.trim() : ''
    const projectType = typeof request.projectType === 'string' ? request.projectType.trim() : ''
    const budget = typeof request.budget === 'string' ? request.budget.trim() : ''
    const message = typeof request.message === 'string' ? request.message.trim() : ''

    if (!name || name.length > 100) {
        throw createError({ statusCode: 400, statusMessage: 'Ingresa un nombre válido (máximo 100 caracteres).' })
    }

    if (
        !email
        || email.length > 254
        || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
        throw createError({ statusCode: 400, statusMessage: 'Ingresa un correo electrónico válido.' })
    }

    if (!projectType || projectType.length > 100) {
        throw createError({ statusCode: 400, statusMessage: 'Ingresa un tipo de proyecto válido.' })
    }

    if (request.budget !== undefined && typeof request.budget !== 'string') {
        throw createError({ statusCode: 400, statusMessage: 'El presupuesto debe ser texto.' })
    }
    if (budget.length > 100) {
        throw createError({ statusCode: 400, statusMessage: 'El presupuesto no puede superar 100 caracteres.' })
    }

    if (message.length < 10 || message.length > 3000) {
        throw createError({ statusCode: 400, statusMessage: 'El mensaje debe tener entre 10 y 3000 caracteres.' })
    }

    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
        throw createError({ statusCode: 500, statusMessage: 'Falta configurar RESEND_API_KEY en el servidor.' })
    }

    const resend = new Resend(apiKey)
    const safeName = escapeHtml(name)
    const safeEmail = escapeHtml(email)
    const safeProjectType = escapeHtml(projectType)
    const safeBudget = escapeHtml(budget || 'Prefiero conversarlo')
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br>')

    try {
        const notification = await resend.emails.send({
            from: 'Notificaciones Web <notificaciones@sevcode.dev>',
            to: 'contacto@sevcode.dev',
            replyTo: email,
            subject: 'Nueva solicitud de cotización - SevCode Studi',
            text: [
                'Nueva solicitud de cotización',
                `Nombre: ${name}`,
                `Correo: ${email}`,
                `Tipo de proyecto: ${projectType}`,
                `Presupuesto: ${budget || 'Prefiero conversarlo'}`,
                '',
                message,
            ].join('\n'),
            html: brandedEmail(
                'Nueva solicitud de cotización',
                `Nueva solicitud de ${safeName} para ${safeProjectType}.`,
                `
                    <p style="margin:0 0 24px;color:#5a6b85;">Recibiste una nueva solicitud. Puedes responder directamente a este correo para contactar al cliente.</p>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;border-collapse:collapse;">
                        <tr>
                            <td style="padding:12px 14px;border-bottom:1px solid #e4e9f0;color:#5a6b85;font-size:13px;font-weight:700;">Nombre</td>
                            <td style="padding:12px 14px;border-bottom:1px solid #e4e9f0;color:#09284b;font-size:14px;">${safeName}</td>
                        </tr>
                        <tr>
                            <td style="padding:12px 14px;border-bottom:1px solid #e4e9f0;color:#5a6b85;font-size:13px;font-weight:700;">Correo</td>
                            <td style="padding:12px 14px;border-bottom:1px solid #e4e9f0;color:#09284b;font-size:14px;">${safeEmail}</td>
                        </tr>
                        <tr>
                            <td style="padding:12px 14px;border-bottom:1px solid #e4e9f0;color:#5a6b85;font-size:13px;font-weight:700;">Proyecto</td>
                            <td style="padding:12px 14px;border-bottom:1px solid #e4e9f0;color:#09284b;font-size:14px;">${safeProjectType}</td>
                        </tr>
                        <tr>
                            <td style="padding:12px 14px;color:#5a6b85;font-size:13px;font-weight:700;">Presupuesto</td>
                            <td style="padding:12px 14px;color:#09284b;font-size:14px;">${safeBudget}</td>
                        </tr>
                    </table>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;margin-top:24px;">
                        <tr>
                            <td style="padding:18px 20px;background-color:#f4f6f9;border-left:4px solid #f48106;">
                                <h2 style="margin:0 0 8px;color:#09284b;font-size:16px;">Detalles del proyecto</h2>
                                <p style="margin:0;color:#5a6b85;font-size:14px;line-height:1.7;">${safeMessage}</p>
                            </td>
                        </tr>
                    </table>
                `,
            ),
        })

        if (notification.error) {
            console.error('Resend failed to send the contact notification:', notification.error)
            throw createError({ statusCode: 500, statusMessage: 'No se pudo enviar la solicitud de contacto.' })
        }

        try {
            const confirmation = await resend.emails.send({
                from: 'Sebastián Valarezo <contacto@sevcode.dev>',
                to: email,
                subject: 'Recibimos tu solicitud de cotización',
                text: `Hola ${name},\n\nGracias por contactarme. Recibí tu solicitud sobre ${projectType} y me pondré en contacto contigo pronto.\n\nSebastián Valarezo`,
                html: brandedEmail(
                    'Recibimos tu solicitud',
                    'Gracias por ponerte en contacto con SevCode.',
                    `
                        <p style="margin:0 0 16px;color:#09284b;">Hola <strong>${safeName}</strong>,</p>
                        <p style="margin:0 0 20px;color:#5a6b85;">Gracias por compartir tu idea. Ya recibí tu solicitud para <strong style="color:#09284b;">${safeProjectType}</strong> y me pondré en contacto contigo pronto.</p>
                        <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0;">
                            <tr>
                                <td style="padding:12px 16px;background-color:#fdecd9;border-radius:8px;color:#09284b;font-size:13px;">
                                    Si necesitas añadir algún detalle, responde a este correo.
                                </td>
                            </tr>
                        </table>
                        <p style="margin:0;color:#5a6b85;">Saludos,<br><strong style="color:#09284b;">Sebastián Valarezo</strong></p>
                    `,
                ),
            })

            if (confirmation.error) {
                console.error('Resend failed to send the contact confirmation:', confirmation.error)
            }
        } catch (error) {
            console.error('Resend failed to send the contact confirmation:', error)
        }
    } catch (error) {
        if (error && typeof error === 'object' && 'statusCode' in error) {
            throw error
        }

        console.error('Resend contact email request failed:', error)
        throw createError({ statusCode: 500, statusMessage: 'No se pudieron enviar los correos. Verifica la configuración de Resend.' })
    }

    return { success: true }
})
