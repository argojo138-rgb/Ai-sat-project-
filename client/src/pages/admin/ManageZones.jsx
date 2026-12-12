import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Table from '../../components/ui/Table';
import Modal from '../../components/ui/Modal';
import ZoneForm from '../../components/forms/ZoneForm';

const ManageZones = () => {
  const [zones, setZones] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    const { data } = await api.get('/zones');
    setZones(data.data || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/zones/${editing._id}`, payload);
        toast.success('Zone updated');
      } else {
        await api.post('/zones', payload);
        toast.success('Zone created');
      }
      setModalOpen(false);
      setEditing(null);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/zones/${id}`);
    toast.success('Zone deleted');
    loadAll();
  };

  const columns = [
    { key: 'name', label: 'Zone Name', render: (r) => <span className="font-semibold text-white">{r.name}</span> },
    { key: 'type', label: 'Severity', render: (r) => <Badge tone={r.type}>{r.type}</Badge> },
    { key: 'riskScore', label: 'Risk Score', render: (r) => <span className="font-mono text-cyan-300">{r.riskScore}/100</span> },
    { key: 'population', label: 'Population', render: (r) => <span className="font-mono">{(r.population || 0).toLocaleString()}</span> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setEditing(r);
              setModalOpen(true);
            }}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(r._id)}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Manage Emergency Zones</h1>
          <p className="text-xs text-slate-400">Configure hazard polygons, population density, and risk scores</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> Add Zone
        </Button>
      </div>

      <Table columns={columns} data={zones} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Create Emergency Zone'}
      >
        <ZoneForm initialData={editing} onSubmit={handleSubmit} loading={saving} />
      </Modal>
    </div>
  );
};

export default ManageZones;
