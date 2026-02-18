import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import GigCard from '../components/gigs/GigCard';
import toast from 'react-hot-toast';

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [avatarFile, setAvatarFile] = useState(null);
  const isOwner = currentUser?._id === id;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get(`/users/${id}`);
        setProfile(data);
        setFormData({ bio: data.bio, country: data.country, skills: data.skills?.join(', ') || '' });
        if (data.role === 'freelancer') {
          const gigsRes = await api.get(`/gigs?sellerId=${id}`);
          setGigs(gigsRes.data.gigs || []);
        }
      } catch { toast.error('Profile not found'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [id]);

  const handleSave = async () => {
    try {
      const fd = new FormData();
      fd.append('bio', formData.bio || '');
      fd.append('country', formData.country || '');
      const skillsArr = formData.skills.split(',').map(s => s.trim()).filter(Boolean);
      skillsArr.forEach(s => fd.append('skills[]', s));
      if (avatarFile) fd.append('avatar', avatarFile);

      const { data } = await api.put(`/users/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setProfile(data);
      if (isOwner) updateUser(data);
      setEditing(false);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600" /></div>;
  if (!profile) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="card p-8 mb-8">
        <div className="flex flex-col sm:flex-row gap-6 items-start">
          {/* Avatar */}
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center overflow-hidden">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.username} className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl font-bold text-green-600">{profile.username[0].toUpperCase()}</span>
              )}
            </div>
            {editing && (
              <label className="absolute bottom-0 right-0 w-7 h-7 bg-green-600 rounded-full flex items-center justify-center cursor-pointer">
                <span className="text-white text-xs">📷</span>
                <input type="file" accept="image/*" className="hidden" onChange={e => setAvatarFile(e.target.files[0])} />
              </label>
            )}
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{profile.username}</h1>
                <p className="text-sm text-gray-500 capitalize mt-0.5">{profile.role}</p>
                {profile.country && !editing && <p className="text-sm text-gray-600 mt-1">📍 {profile.country}</p>}
              </div>
              {isOwner && !editing && (
                <button onClick={() => setEditing(true)} className="btn-secondary text-sm">Edit Profile</button>
              )}
            </div>

            {editing ? (
              <div className="mt-4 space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                  <input value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} className="input-field" placeholder="USA" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                  <textarea value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} rows={3} className="input-field resize-none" placeholder="Tell others about yourself..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Skills (comma separated)</label>
                  <input value={formData.skills} onChange={e => setFormData({...formData, skills: e.target.value})} className="input-field" placeholder="React, Node.js, Design" />
                </div>
                <div className="flex gap-2">
                  <button onClick={handleSave} className="btn-primary">Save Changes</button>
                  <button onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
                </div>
              </div>
            ) : (
              <>
                {profile.bio && <p className="text-gray-600 mt-3">{profile.bio}</p>}
                {profile.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {profile.skills.map(s => (
                      <span key={s} className="bg-green-100 text-green-700 text-xs font-medium px-3 py-1 rounded-full">{s}</span>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Gigs Section */}
      {profile.role === 'freelancer' && gigs.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">{profile.username}'s Gigs</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {gigs.map(gig => <GigCard key={gig._id} gig={gig} />)}
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
