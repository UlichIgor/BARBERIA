# WhatsApp booking notifications

Send booking notifications to the owner using Meta WhatsApp Cloud API.

Edge Function secrets required:
- `WHATSAPP_ACCESS_TOKEN`: Meta Cloud API access token
- `WHATSAPP_PHONE_NUMBER_ID`: sender number ID from Meta
- `WHATSAPP_TO`: recipient international format, digits only; defaults to 34643193190

Deploy this function after configuring the secrets. Tokens must never be added to frontend source or repository. The recipient must opt in to business messages. Approved templates may be needed outside the service window.
