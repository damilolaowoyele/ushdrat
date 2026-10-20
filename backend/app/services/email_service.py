from flask_mail import Message
from flask import current_app
from app.extensions import mail
from flask import render_template
import logging

class EmailService:
    @staticmethod
    def send_email(subject, recipients, body=None, template_name=None, context=None):
        """
        Sends an email using Flask-Mail.

        :param subject: Subject of the email
        :param recipients: List of recipient email addresses
        :param body: Plain text body of the email
        :param template_name: name of the HTML template to render (optional)
        :param sender: Sender email address (optional, defaults to app's MAIL_DEFAULT_SENDER)
        """

        sender = current_app.config.get('MAIL_USERNAME')

        if not sender:
            raise ValueError("MAIL_USERNAME is not configured in the app.")

        html_body = None

        if template_name:
            if not context:
                raise ValueError("context must be provided if template_name is specified.")
            # Render the HTML template with the provided context
            html_body = render_template(template_name, **context)

        # html_body = render_template(template_name, **context)
        msg = Message(subject, recipients=recipients, body=body, html=html_body, sender=sender)
        mail.send(msg)
        logging.info(f"Email sent to {recipients} with subject '{subject}'")

