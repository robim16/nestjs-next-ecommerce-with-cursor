type Props = {
  subtotal: number;
  shipping?: number;
  total: number;
};

export function CartSummary({ subtotal, shipping = 0, total }: Props) {
  return (
    <div className="bg-neutral-50 rounded-lg p-6">
      <h3 className="font-semibold text-lg mb-4">Resumen</h3>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        {shipping > 0 && (
          <div className="flex justify-between">
            <span>Envío</span>
            <span>${shipping.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between font-bold text-base pt-2 border-t">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
