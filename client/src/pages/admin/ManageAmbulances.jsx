import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchAmbulances,
  createAmbulance,
  updateAmbulance,
  deleteAmbulance,
} from '../../services/ambulanceService';
import { fetchHospitals } from '../../services/hospitalService';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Table from '../../components/ui/Table';
import Modal from '../../components/ui/Modal';
import AmbulanceForm from '../../components/forms/AmbulanceForm';

const ManageAmbulances = () => {
  const [ambulances, setAmbulances] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    const [a, h] = await Promise.all([fetchAmbulances(), fetchHospitals()]);
    setAmbulances(a);
    setHospitals(h);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubmit = async (formData) => {
    setSaving(true);
    try {
      if (editing) {
        await updateAmbulance(editing._id, formData);
        toast.success('Ambulance updated');
      } else {
        await createAmbulance(formData);
        toast.success('Ambulance registered');
      }
      setModalOpen(false);
      setEditing(null);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await deleteAmbulance(id);
    toast.success('Ambulance removed');
    loadAll();
  };

  const columns = [
    {
      key: 'name',
      label: 'Unit',
      render: (row) => (
        <div className="flex items-center gap-3">
          <img src={row.photo} alt={row.name} className="h-10 w-12 rounded-lg object-cover" />
          <div>
            <p className="font-semibold text-white">{row.name}</p>
            <p className="font-mono text-xs text-cyan-300">{row.regNo}</p>
          </div>
        </div>
      ),
    },
    { key: 'driver', label: 'Driver', render: (r) => <span>{r.driver} ({r.contact})</span> },
    { key: 'type', label: 'Type' },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <Badge tone={r.status === 'Available' ? 'safe' : r.status === 'On Mission' ? 'cyan' : 'neutral'}>
          {r.status}
        </Badge>
      ),
    },
    { key: 'fuel', label: 'Fuel', render: (r) => <span className="font-mono">{r.fuel}%</span> },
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
          <h1 className="text-xl font-bold text-white">Manage Ambulance Fleet</h1>
          <p className="text-xs text-slate-400">Add, edit, assign hospital bases, and track unit status</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> Add Ambulance
        </Button>
      </div>

      <Table columns={columns} data={ambulances} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Register New Ambulance'}
      >
        <AmbulanceForm
          initialData={editing}
          hospitals={hospitals}
          onSubmit={handleSubmit}
          loading={saving}
        />
      </Modal>
    </div>
  );
};

export default ManageAmbulances;
