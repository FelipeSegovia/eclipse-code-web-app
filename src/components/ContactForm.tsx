import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, AlertCircle, MessageSquare, Mail, Loader2 } from 'lucide-react';

interface ContactFormProps {
  provider: 'web3forms' | 'formspree' | 'solo-whatsapp';
  endpointOrKey: string;
  contactEmail: string;
  whatsappPhone: string;
  productOptions: Array<{ slug: string; nombre: string }>;
}

export default function ContactForm({
  provider,
  endpointOrKey,
  contactEmail,
  whatsappPhone,
  productOptions,
}: ContactFormProps) {
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [organizacion, setOrganizacion] = useState('');
  const [productoInteres, setProductoInteres] = useState(
    productOptions[0]?.nombre || 'Consulta general'
  );
  const [mensaje, setMensaje] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const requestedSlug = params.get('producto') || params.get('tema');
      if (!requestedSlug) return;
      const match = productOptions.find((opt) => opt.slug === requestedSlug);
      if (match) {
        setProductoInteres(match.nombre);
      }
    } catch {
      // Ignore query parsing issues
    }
  }, [productOptions]);

  const hasRemoteEndpoint =
    provider !== 'solo-whatsapp' && endpointOrKey.trim().length > 0;

  const buildDirectWhatsappHref = () => {
    const cleanPhone = whatsappPhone.replace(/[^\d]/g, '');
    const text = [
      `Hola equipo de EclipseCode, soy ${nombre || 'un visitante'}.`,
      organizacion ? `Organización: ${organizacion}.` : '',
      `Producto de interés: ${productoInteres}.`,
      correo ? `Correo: ${correo}.` : '',
      mensaje ? `Mensaje: ${mensaje}` : '',
    ]
      .filter(Boolean)
      .join(' ');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  const buildDirectMailtoHref = () => {
    const subject = `Consulta desde EclipseCode — ${productoInteres}`;
    const body = [
      `Nombre: ${nombre}`,
      organizacion ? `Institución / Empresa: ${organizacion}` : '',
      `Correo: ${correo}`,
      `Interés: ${productoInteres}`,
      '',
      mensaje,
    ]
      .filter(Boolean)
      .join('\n');
    return `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage('');

    if (!nombre.trim() || !correo.trim() || !mensaje.trim()) {
      setStatus('error');
      setErrorMessage('Completa tu nombre, correo electrónico y mensaje antes de enviar.');
      return;
    }

    if (!hasRemoteEndpoint) {
      window.open(buildDirectWhatsappHref(), '_blank', 'noopener,noreferrer');
      setStatus('success');
      return;
    }

    setStatus('submitting');

    try {
      if (provider === 'web3forms') {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: endpointOrKey.trim(),
            subject: `[EclipseCode] Consulta sobre ${productoInteres}`,
            from_name: nombre.trim(),
            email: correo.trim(),
            organizacion: organizacion.trim() || 'No especificada',
            producto: productoInteres,
            message: mensaje.trim(),
          }),
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'No se pudo enviar el mensaje.');
        }
      } else if (provider === 'formspree') {
        const response = await fetch(endpointOrKey.trim(), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            nombre: nombre.trim(),
            email: correo.trim(),
            organizacion: organizacion.trim(),
            producto: productoInteres,
            mensaje: mensaje.trim(),
          }),
        });
        if (!response.ok) {
          throw new Error('El servicio de envío devolvió un error. Intenta nuevamente o escribe por WhatsApp.');
        }
      }

      setStatus('success');
      setNombre('');
      setCorreo('');
      setOrganizacion('');
      setMensaje('');
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'No pudimos entregar tu mensaje. Usa WhatsApp o correo directo mientras revisamos el envío.'
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="ec-glass-panel rounded-2xl p-6 sm:p-8"
      noValidate
    >
      <div className="border-b border-hairline pb-5">
        <h2 className="font-display text-xl font-bold text-ink">Envíanos un mensaje</h2>
        <p className="mt-1.5 text-sm text-ink-muted">
          Cuéntanos qué producto quieres evaluar o qué necesita tu institución.
        </p>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="ec-nombre" className="block text-sm font-medium text-ink">
            Nombre y apellido
          </label>
          <input
            id="ec-nombre"
            name="nombre"
            type="text"
            required
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Andrea González"
            className="ec-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="ec-correo" className="block text-sm font-medium text-ink">
            Correo electrónico
          </label>
          <input
            id="ec-correo"
            name="correo"
            type="email"
            required
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="nombre@institucion.cl"
            className="ec-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="ec-org" className="block text-sm font-medium text-ink">
            Colegio o empresa <span className="font-normal text-ink-subtle">(opcional)</span>
          </label>
          <input
            id="ec-org"
            name="organizacion"
            type="text"
            value={organizacion}
            onChange={(e) => setOrganizacion(e.target.value)}
            placeholder="Ej. Colegio San Mateo"
            className="ec-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="ec-producto" className="block text-sm font-medium text-ink">
            Tema o producto de interés
          </label>
          <select
            id="ec-producto"
            name="producto"
            value={productoInteres}
            onChange={(e) => setProductoInteres(e.target.value)}
            className="ec-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
          >
            {productOptions.map((opt) => (
              <option key={opt.slug} value={opt.nombre} className="bg-surface text-ink">
                {opt.nombre}
              </option>
            ))}
            <option value="Consulta general" className="bg-surface text-ink">
              Consulta general sobre EclipseCode
            </option>
          </select>
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor="ec-mensaje" className="block text-sm font-medium text-ink">
          Mensaje
        </label>
        <textarea
          id="ec-mensaje"
          name="mensaje"
          rows={4}
          required
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          placeholder="Cuéntanos brevemente tu contexto, cantidad de usuarios o fecha estimada."
          className="ec-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
        />
      </div>

      {status === 'error' && (
        <div
          role="alert"
          className="ec-state-enter ec-alert-error mt-5 flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {status === 'success' && (
        <div
          role="status"
          className="ec-state-enter mt-5 flex items-start gap-2.5 rounded-xl border border-corona/35 bg-corona/15 px-4 py-3 text-sm text-corona-bright"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {hasRemoteEndpoint
              ? 'Mensaje enviado. Te responderemos a la brevedad en horario hábil.'
              : 'Abrimos WhatsApp con tu consulta lista para enviar.'}
          </span>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="ec-btn ec-btn-white inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {status === 'submitting' && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          <span>
            {status === 'submitting'
              ? 'Enviando mensaje...'
              : hasRemoteEndpoint
                ? 'Enviar mensaje'
                : 'Enviar por WhatsApp'}
          </span>
        </button>

        {!hasRemoteEndpoint && contactEmail && (
          <a
            href={buildDirectMailtoHref()}
            className="ec-btn ec-btn-glass inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
          >
            <Mail className="h-4 w-4 text-corona-bright" aria-hidden="true" />
            <span>Abrir en mi correo</span>
          </a>
        )}

        {hasRemoteEndpoint && whatsappPhone && (
          <a
            href={buildDirectWhatsappHref()}
            target="_blank"
            rel="noopener noreferrer"
            className="ec-btn ec-btn-glass inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium"
          >
            <MessageSquare className="h-4 w-4 text-corona-bright" aria-hidden="true" />
            <span>Prefiero WhatsApp</span>
          </a>
        )}
      </div>
    </form>
  );
}
