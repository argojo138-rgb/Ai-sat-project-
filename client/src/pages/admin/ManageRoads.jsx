import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Table from '../../components/ui/Table';
import Modal from '../../components/ui/Modal';
import RoadForm from '../../components/forms/RoadForm';

const COND_TONE = {
  blocked: 'critical',
  flooded: 'critical',
  damaged: 'high',
  'traffic-heavy': 'warning',
  clear: 'safe',
};

const ManageRoads = () => {
  const [roads, setRoads] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    const { data } = await api.get('/roads');
    setRoads(data.data || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/roads/${editing._id}`, payload);
        toast.success('Road condition updated');
      } else {
        await api.post('/roads', payload);
        toast.success('Road added');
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
    await api.delete(`/roads/${id}`);
    toast.success('Road deleted');
    loadAll();
  };

  const columns = [
    { key: 'name', label: 'Corridor', render: (r) => <span className="font-semibold text-white">{r.name}</span> },
    { key: 'condition', label: 'Condition', render: (r) => <Badge tone={COND_TONE[r.condition]}>{r.condition}</Badge> },
    { key: 'severity', label: 'Severity', render: (r) => <span className="font-mono">{r.severity}/10</span> },
    { key: 'clearedIn', label: 'Est. Clearance' },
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
          <h1 className="text-xl font-bold text-white">Manage Road Network Conditions</h1>
          <p className="text-xs text-slate-400">Flag flooded, blocked, or damaged corridors to update OSRM evacuation avoidance</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> Add Road
        </Button>
      </div>

      <Table columns={columns} data={roads} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add Road Condition'}
      >
        <RoadForm initialData={editing} onSubmit={handleSubmit} loading={saving} />
      </Modal>
    </div>
  );
};

export default ManageRoads;
