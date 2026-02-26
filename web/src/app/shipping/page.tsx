export default function ShippingPage() {
  return (
    <div className="container mx-auto px-4 py-12 space-y-4">
      <h1 className="text-3xl font-bold">Envíos y entregas</h1>
      <p className="text-neutral-600">
        Ofrecemos envíos a todo el país con diferentes transportistas. Los tiempos y costos pueden variar según tu
        ubicación y el tipo de producto.
      </p>
      <ul className="list-disc pl-5 space-y-1 text-neutral-700">
        <li>Tiempo estimado de entrega: 2 a 7 días hábiles.</li>
        <li>Seguimiento en línea disponible para la mayoría de los envíos.</li>
        <li>Te enviaremos el número de seguimiento por correo cuando tu pedido sea despachado.</li>
      </ul>
    </div>
  );
}

