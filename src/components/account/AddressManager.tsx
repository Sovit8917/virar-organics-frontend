'use client';

import { MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorNotice, Spinner } from '@/components/ui/misc';
import { errorMessage } from '@/lib/api';
import { createAddress, deleteAddress, listAddresses, updateAddress } from '@/lib/services/addresses';
import type { Address } from '@/lib/types';
import { AddressForm } from './AddressForm';
import { AddressLines, AddressTitle } from './AddressCard';

export function AddressManager() {
  const [items, setItems] = useState<Address[] | null>(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'list' | 'new' | string>('list'); // string = editing id

  const load = useCallback(async () => {
    try {
      setItems(await listAddresses());
      setError('');
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  if (error) return <ErrorNotice message={error} />;
  if (!items) return <Spinner label="Loading addresses…" />;

  if (mode === 'new') {
    return (
      <Panel title="Add a new address">
        <AddressForm
          onCancel={() => setMode('list')}
          onSubmit={async (input) => {
            await createAddress(input);
            toast.success('Address added');
            await load();
            setMode('list');
          }}
        />
      </Panel>
    );
  }

  const editing = items.find((a) => a.id === mode);
  if (editing) {
    return (
      <Panel title="Edit address">
        <AddressForm
          initial={editing}
          submitLabel="Save changes"
          onCancel={() => setMode('list')}
          onSubmit={async (input) => {
            await updateAddress(editing.id, input);
            toast.success('Address updated');
            await load();
            setMode('list');
          }}
        />
      </Panel>
    );
  }

  const remove = async (a: Address) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      await deleteAddress(a.id);
      toast.success('Address deleted');
      await load();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const makeDefault = async (a: Address) => {
    try {
      await updateAddress(a.id, { isDefault: true });
      await load();
      toast.success('Default address updated');
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setMode('new')} size="sm"><Plus className="h-4 w-4" /> Add address</Button>
      </div>
      {items.length === 0 ? (
        <EmptyState icon={<MapPin className="h-6 w-6" />} title="No saved addresses" text="Add a delivery address to speed up checkout." />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {items.map((a) => (
            <li key={a.id} className="flex flex-col rounded-2xl border border-line bg-white p-5">
              <AddressTitle a={a} />
              <div className="mt-2 flex-1"><AddressLines a={a} /></div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => setMode(a.id)}><Pencil className="h-3.5 w-3.5" /> Edit</Button>
                {!a.isDefault && <Button size="sm" variant="ghost" onClick={() => makeDefault(a)}>Make default</Button>}
                <Button size="sm" variant="danger" onClick={() => remove(a)}><Trash2 className="h-3.5 w-3.5" /> Delete</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-2xl rounded-2xl border border-line bg-white p-6">
      <h2 className="mb-5 text-xl font-semibold">{title}</h2>
      {children}
    </div>
  );
}
