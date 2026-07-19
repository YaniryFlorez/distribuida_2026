import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { customersService } from '../services/customersService';
import type { Customer } from '../types/entities';

export function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    if (id) {
      customersService.findById(Number(id)).then(setCustomer);
    }
  }, [id]);

  const handleDelete = () => {
    if (!customer) {
      return;
    }
    if (!window.confirm('¿Eliminar este cliente?')) {
      return;
    }
    customersService.remove(customer.id).then(() => navigate('/customers'));
  };

  if (!customer) {
    return (
      <section className="panel">
        <p>Cliente no encontrado.</p>
        <Link to="/customers">Volver a clientes</Link>
      </section>
    );
  }

  return (
    <section className="panel">
      <h2>Detalle de cliente</h2>
      <dl className="detail">
        <dt>ID</dt>
        <dd>{customer.id}</dd>
        <dt>Nombre</dt>
        <dd>
          {customer.firstName} {customer.lastName}
        </dd>
        <dt>Email</dt>
        <dd>{customer.email}</dd>
        <dt>Teléfono</dt>
        <dd>{customer.phone ?? '-'}</dd>
        <dt>Dirección</dt>
        <dd>{customer.address ?? '-'}</dd>
        <dt>Creado</dt>
        <dd>{customer.createdAt ?? '-'}</dd>
      </dl>
      <div className="actions">
        <Link to="/customers">Volver</Link>
        <button className="btn btn-danger" onClick={handleDelete}>
          Eliminar
        </button>
      </div>
    </section>
  );
}
