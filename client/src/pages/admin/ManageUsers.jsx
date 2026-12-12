import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';

const ManageUsers = () => {
  const [users, setUsers] = useState([]);

  const loadUsers = async () => {
    const { data } = await api.get('/users');
    setUsers(data.data || []);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const toggleBan = async (id) => {
    try {
      await api.patch(`/users/${id}/ban`);
      toast.success('User status updated');
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const toggleRole = async (user) => {
    const nextRole = user.role === 'admin' ? 'public' : 'admin';
    await api.patch(`/users/${user._id}/role`, { role: nextRole });
    toast.success(`Role updated to ${nextRole}`);
    loadUsers();
  };

  const columns = [
    { key: 'name', label: 'User', render: (r) => <div><p className="font-semibold text-white">{r.name}</p><p className="text-xs text-slate-400">{r.email}</p></div> },
    { key: 'role', label: 'Role', render: (r) => <Badge tone={r.role === 'admin' ? 'cyan' : 'neutral'}>{r.role}</Badge> },
    { key: 'status', label: 'Account', render: (r) => <Badge tone={r.banned ? 'critical' : 'safe'}>{r.banned ? 'Suspended' : 'Active'}</Badge> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => toggleRole(r)}>
            {r.role === 'admin' ? 'Demote' : 'Promote Admin'}
          </Button>
          <Button size="sm" variant={r.banned ? 'success' : 'danger'} onClick={() => toggleBan(r._id)}>
            {r.banned ? 'Unban' : 'Ban'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">User & Access Management</h1>
        <p className="text-xs text-slate-400">Promote commanders or suspend compromised accounts</p>
      </div>
      <Table columns={columns} data={users} />
    </div>
  );
};

export default ManageUsers;
