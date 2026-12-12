import React, { useEffect, useState } from 'react';
import { Users, UserSearch } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const Community = () => {
  const [missing, setMissing] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [mpForm, setMpForm] = useState({
    name: '',
    age: 25,
    lastSeenLocation: '',
    contactPhone: '',
    description: '',
  });
  const [volForm, setVolForm] = useState({
    name: '',
    phone: '',
    email: '',
    skills: 'First Aid, Logistics',
    zone: 'Kurla Mithi Flood Basin',
  });

  const loadData = async () => {
    const [m, v] = await Promise.all([
      api.get('/community/missing-persons'),
      api.get('/community/volunteers'),
    ]);
    setMissing(m.data.data || []);
    setVolunteers(v.data.data || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const submitMissing = async (e) => {
    e.preventDefault();
    await api.post('/community/missing-persons', mpForm);
    toast.success('Missing person report posted');
    setMpForm({ name: '', age: 25, lastSeenLocation: '', contactPhone: '', description: '' });
    loadData();
  };

  const submitVolunteer = async (e) => {
    e.preventDefault();
    await api.post('/community/volunteers', volForm);
    toast.success('Volunteer registered with Aegis Relief Corps');
    setVolForm({ name: '', phone: '', email: '', skills: 'First Aid, Logistics', zone: '' });
    loadData();
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-sky-200 dark:border-white/10 bg-gradient-to-r from-amber-50 via-sky-50 to-emerald-50 dark:from-white/5 dark:via-white/5 dark:to-white/5 p-5 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          Missing Persons & Volunteer Coordination
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Citizen search registry and verified emergency responder onboarding
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Missing Persons */}
        <Card
          glow
          className="space-y-4 border-t-4 border-t-amber-500 dark:border-t-amber-400 bg-gradient-to-b from-amber-50/50 via-white to-white dark:from-[#111C33] dark:to-[#111C33]"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-400/30">
                <UserSearch className="h-4 w-4" />
              </span>
              Report Missing Person
            </h2>
            <Badge tone="warning">{missing.length} Cases</Badge>
          </div>

          <form onSubmit={submitMissing} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input
              required
              placeholder="Full Name"
              value={mpForm.name}
              onChange={(e) => setMpForm({ ...mpForm, name: e.target.value })}
              className="rounded-xl border border-amber-200 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2.5 text-slate-900 dark:text-white"
            />
            <input
              required
              type="number"
              placeholder="Age"
              value={mpForm.age}
              onChange={(e) => setMpForm({ ...mpForm, age: e.target.value })}
              className="rounded-xl border border-amber-200 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2.5 text-slate-900 dark:text-white"
            />
            <input
              required
              placeholder="Last Seen Location"
              value={mpForm.lastSeenLocation}
              onChange={(e) => setMpForm({ ...mpForm, lastSeenLocation: e.target.value })}
              className="rounded-xl border border-amber-200 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2.5 text-slate-900 dark:text-white"
            />
            <input
              required
              placeholder="Contact Phone"
              value={mpForm.contactPhone}
              onChange={(e) => setMpForm({ ...mpForm, contactPhone: e.target.value })}
              className="rounded-xl border border-amber-200 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2.5 text-slate-900 dark:text-white"
            />
            <input
              placeholder="Clothing / Identification Notes"
              value={mpForm.description}
              onChange={(e) => setMpForm({ ...mpForm, description: e.target.value })}
              className="sm:col-span-2 rounded-xl border border-amber-200 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2.5 text-slate-900 dark:text-white"
            />
            <Button type="submit" variant="warning" size="sm" className="sm:col-span-2 py-2.5">
              Submit Missing Person Report
            </Button>
          </form>

          <div className="space-y-2.5 max-h-64 overflow-y-auto pt-2">
            {missing.map((m, idx) => (
              <motion.div
                key={m._id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`rounded-xl border border-l-4 p-3 text-xs flex justify-between gap-2 transition hover:shadow-md ${
                  m.status === 'Located' || m.status === 'Safe'
                    ? 'border-emerald-200 border-l-emerald-500 bg-emerald-50/70 dark:border-white/10 dark:border-l-emerald-400 dark:bg-white/5'
                    : 'border-amber-200 border-l-amber-500 bg-amber-50/70 dark:border-white/10 dark:border-l-amber-400 dark:bg-white/5'
                }`}
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    {m.name} ({m.age}y)
                  </p>
                  <p className="text-slate-600 dark:text-slate-400">Last seen: {m.lastSeenLocation}</p>
                  <p className="text-slate-700 dark:text-slate-300 mt-0.5">{m.description}</p>
                </div>
                <Badge tone={m.status === 'Located' || m.status === 'Safe' ? 'safe' : 'warning'}>
                  {m.status}
                </Badge>
              </motion.div>
            ))}
          </div>
        </Card>

        {/* Volunteers */}
        <Card
          glow
          className="space-y-4 border-t-4 border-t-emerald-500 dark:border-t-emerald-400 bg-gradient-to-b from-emerald-50/50 via-white to-white dark:from-[#111C33] dark:to-[#111C33]"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-cyan-400 border border-emerald-400/30">
                <Users className="h-4 w-4" />
              </span>
              Volunteer Registration
            </h2>
            <Badge tone="safe">{volunteers.length} Active</Badge>
          </div>

          <form onSubmit={submitVolunteer} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input
              required
              placeholder="Full Name"
              value={volForm.name}
              onChange={(e) => setVolForm({ ...volForm, name: e.target.value })}
              className="rounded-xl border border-emerald-200 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2.5 text-slate-900 dark:text-white"
            />
            <input
              required
              placeholder="Phone"
              value={volForm.phone}
              onChange={(e) => setVolForm({ ...volForm, phone: e.target.value })}
              className="rounded-xl border border-emerald-200 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2.5 text-slate-900 dark:text-white"
            />
            <input
              required
              type="email"
              placeholder="Email"
              value={volForm.email}
              onChange={(e) => setVolForm({ ...volForm, email: e.target.value })}
              className="rounded-xl border border-emerald-200 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2.5 text-slate-900 dark:text-white"
            />
            <input
              placeholder="Preferred Zone"
              value={volForm.zone}
              onChange={(e) => setVolForm({ ...volForm, zone: e.target.value })}
              className="rounded-xl border border-emerald-200 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2.5 text-slate-900 dark:text-white"
            />
            <input
              placeholder="Skills (comma-separated)"
              value={volForm.skills}
              onChange={(e) => setVolForm({ ...volForm, skills: e.target.value })}
              className="sm:col-span-2 rounded-xl border border-emerald-200 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2.5 text-slate-900 dark:text-white"
            />
            <Button type="submit" variant="success" size="sm" className="sm:col-span-2 py-2.5">
              Register as Responder Volunteer
            </Button>
          </form>

          <div className="space-y-2.5 max-h-64 overflow-y-auto pt-2">
            {volunteers.map((v, idx) => (
              <motion.div
                key={v._id}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="rounded-xl border border-sky-200 border-l-4 border-l-sky-500 bg-sky-50/70 dark:border-white/10 dark:border-l-cyan-400 dark:bg-white/5 p-3 text-xs flex justify-between gap-2 transition hover:shadow-md"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{v.name}</p>
                  <p className="text-slate-600 dark:text-slate-400">Zone: {v.zone}</p>
                  <p className="text-sky-700 dark:text-cyan-300 font-medium mt-0.5">
                    {(v.skills || []).join(' • ')}
                  </p>
                </div>
                <Badge tone="cyan">{v.status}</Badge>
              </motion.div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Community;
