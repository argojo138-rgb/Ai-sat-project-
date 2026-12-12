import React, { useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import api from '../../services/api';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';

const AuditLog = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    api.get('/stats/audit-logs').then((res) => setLogs(res.data.data || []));
  }, []);

  const columns = [
    {
      key: 'createdAt',
      label: 'Timestamp',
      render: (r) => (
        <span className="font-mono text-xs text-slate-400">
          {new Date(r.createdAt).toLocaleString()}
        </span>
      ),
    },
    { key: 'actorName', label: 'Operator', render: (r) => <span className="font-semibold text-white">{r.actorName}</span> },
    { key: 'action', label: 'Action', render: (r) => <Badge tone="cyan">{r.action}</Badge> },
    { key: 'resourceType', label: 'Resource' },
    { key: 'details', label: 'Details', render: (r) => <span className="text-xs text-slate-300">{r.details}</span> },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-cyan-400" /> Command Audit Trail
        </h1>
        <p className="text-xs text-slate-400">Immutable record of administrative actions, dispatches, and broadcasts</p>
      </div>
      <Table columns={columns} data={logs} />
    </div>
  );
};

export default AuditLog;
