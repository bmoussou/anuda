// Preselecciona el servicio que viene en la URL (reserva.html?servicio=nie)
const pedido = new URLSearchParams(location.search).get("servicio");
const opcion = [...document.querySelectorAll("#servicio option")].find((o) => o.dataset.id === pedido);
if (opcion) opcion.selected = true;
document.querySelectorAll('input[name="Servicio"][type="checkbox"]').forEach((c) => { if (c.dataset.id === pedido) c.checked = true; });

// Envío real con EmailJS, como en la web de Joan: el mensaje le llega a Itziar a su correo.
// Rellenar con los datos de la cuenta de EmailJS de Anuda (servicio conectado a su Gmail y su plantilla).
// Provisional: cuenta de EmailJS de Bilal (plantilla "Anuda - formulario web"). Cambiar por la de Itzi cuando la tenga.
const EMAILJS = { publicKey: "D6aaLs4Nq8GnkoaXR", serviceId: "service_gxwhxar", templateId: "template_62e14bo" };

const limpio = (t) => String(t).replace(/[<>&]/g, "");

document.querySelectorAll("form[data-email]").forEach((form) => {
  const boton = form.querySelector("button");
  const aviso = form.querySelector(".enviado");
  const textoBoton = boton?.textContent;
  const avisar = (html, error = false) => {
    if (!aviso) return;
    aviso.innerHTML = html;
    aviso.classList.toggle("fallo", error);
    aviso.hidden = false;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!boton || boton.disabled) return;
    if (form.elements.web?.value) return; // campo trampa: solo lo rellenan los robots

    const fd = new FormData(form);
    const datos = Object.fromEntries([...fd].filter(([k]) => k !== "web"));
    datos.Servicio = fd.getAll("Servicio").join(", ");
    if (form.querySelector('input[name="Servicio"][type="checkbox"]') && !datos.Servicio) {
      avisar("Marca al menos un servicio.", true);
      return;
    }
    if (datos.Telefono) datos.Mensaje = `Teléfono: ${datos.Telefono}

${datos.Mensaje || ""}`;
    const nombre = (datos.Nombre || "").trim();

    if (!EMAILJS.publicKey || !EMAILJS.serviceId || !EMAILJS.templateId) {
      console.warn("Formulario sin conectar: faltan las claves de EmailJS en formulario.js");
      avisar(`El formulario aún no está conectado. Mientras tanto, escríbenos a <a href="mailto:${form.dataset.email}">${form.dataset.email}</a>.`, true);
      return;
    }

    boton.disabled = true;
    boton.textContent = "Enviando…";
    try {
      const r = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: EMAILJS.serviceId,
          template_id: EMAILJS.templateId,
          user_id: EMAILJS.publicKey,
          template_params: {
            nombre: datos.Nombre || "",
            apellido: datos.Apellido || "",
            email: datos.Correo || "",
            servicio: datos.Servicio || "",
            mensaje: datos.Mensaje || "",
            reply_to: datos.Correo || "",
          },
        }),
      });
      if (!r.ok) throw new Error(await r.text());
      form.reset();
      boton.textContent = "Mensaje enviado";
      avisar(`Gracias${nombre ? ", " + limpio(nombre) : ""}. Hemos recibido tu mensaje y te responderemos en un máximo de 48 horas.`);
      form.closest(".papel, .contacto-form")?.classList.add("sellada");
    } catch {
      boton.disabled = false;
      boton.textContent = textoBoton;
      avisar(`No se ha podido enviar. Inténtalo de nuevo o escríbenos a <a href="mailto:${form.dataset.email}">${form.dataset.email}</a>.`, true);
    }
  });
});
