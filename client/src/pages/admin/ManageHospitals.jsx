import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchHospitals,
  createHospital,
  updateHospital,
  deleteHospital,
} from '../../services/hospitalService';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Table from '../../components/ui/Table';
import Modal from '../../components/ui/Modal';
import HospitalForm from '../../components/forms/HospitalForm';

const ManageHospitals = () => {
  const [hospitals, setHospitals] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    const data = await fetchHospitals();
    setHospitals(data);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubmit = async (formData) => {
    setSaving(true);
    try {
      if (editing) {
        await updateHospital(editing._id, formData);
        toast.success('Hospital updated');
      } else {
        await createHospital(formData);
        toast.success('Hospital added');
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
    await deleteHospital(id);
    toast.success('Hospital deleted');
    loadAll();
  };

  const columns = [
    {
      key: 'name',
      label: 'Hospital',
      render: (r) => (
        <div className="flex items-center gap-3">
          <img src={r.photo} alt={r.name} className="h-10 w-12 rounded-lg object-cover" />
          <div>
            <p className="font-semibold text-white">{r.name}</p>
            <p className="text-xs text-slate-400">{r.address}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'beds',
      label: 'Beds / ICU',
      render: (r) => (
        <span className="font-mono text-xs">
          {r.beds?.available}/{r.beds?.total} Beds • {r.beds?.icu} ICU
        </span>
      ),
    },
    {
      key: 'oxygen',
      label: 'Oxygen / Blood',
      render: (r) => (
        <span className="text-xs">
          {r.oxygen} u • {r.bloodBank?.status}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <Badge tone={r.status === 'Open' ? 'safe' : r.status === 'Full' ? 'critical' : 'warning'}>
          {r.status}
        </Badge>
      ),
    },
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
          <h1 className="text-xl font-bold text-white">Manage Hospitals</h1>
          <p className="text-xs text-slate-400">Control bed capacity, ICU slots, ventilators, and blood bank status</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" /> Add Hospital
        </Button>
      </div>

      <Table columns={columns} data={hospitals} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Add Trauma Hospital'}
      >
        <HospitalForm initialData={editing} onSubmit={handleSubmit} loading={saving} />
      </Modal>
    </div>
  );
};

export default ManageHospitals;
