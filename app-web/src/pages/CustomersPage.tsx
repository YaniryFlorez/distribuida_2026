import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { customersService } from '../services/customersService';
import type { Customer } from '../types/entities';

const emptyForm = { firstName: '', lastName: '', email: '', phone: '', address: '' };

export function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);

  const loadCustomers = () => {
    customersService.findAll().then(setCustomers);
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim()) {
      return;
    }

    const request = editingId
      ? customersService.update(editingId, form)
      : customersService.create(form);

    request.then(() => {
      resetForm();
      loadCustomers();
    });
  };

  const handleEdit = (customer: Customer) => {
    setEditingId(customer.id);
    setForm({
      firstName: customer.firstName,
      lastName: customer.lastName,
      email: customer.email,
      phone: customer.phone ?? '',
      address: customer.address ?? '',
    });
  };

  const handleDelete = (id: number) => {
    if (!window.confirm('¿Eliminar este cliente?')) {
      return;
    }
    customersService.remove(id).then(loadCustomers);
  };

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Clientes</h2>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <input
          className="input"
          placeholder="Nombres"
          value={form.firstName}
          onChange={(event) => setForm({ ...form, firstName: event.target.value })}
        />
        <input
          className="input"
          placeholder="Apellidos"
          value={form.lastName}
          onChange={(event) => setForm({ ...form, lastName: event.target.value })}
        />
        <input
          className="input"
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
        />
        <input
          className="input"
          placeholder="Teléfono"
          value={form.phone}
          onChange={(event) => setForm({ ...form, phone: event.target.value })}
        />
        <input
          className="input"
          placeholder="Dirección"
          value={form.address}
          onChange={(event) => setForm({ ...form, address: event.target.value })}
        />
        <button className="btn" type="submit">
          {editingId ? 'Guardar' : 'Crear'}
        </button>
        {editingId && (
          <button className="btn btn-secondary" type="button" onClick={resetForm}>
            Cancelar
          </button>
        )}
      </form>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Email</th>
              <th>Teléfono</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty">
                  Sin resultados
                </td>
              </tr>
            ) : (
              customers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.id}</td>
                  <td>
                    {customer.firstName} {customer.lastName}
                  </td>
                  <td>{customer.email}</td>
                  <td>{customer.phone}</td>
                  <td className="actions">
                    <Link to={`/customers/${customer.id}`}>Ver</Link>
                    <button className="btn btn-secondary" onClick={() => handleEdit(customer)}>
                      Editar
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(customer.id)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
