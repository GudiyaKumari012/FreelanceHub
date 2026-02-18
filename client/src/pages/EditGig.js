import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../utils/api';
import toast from 'react-hot-toast';

const CATEGORIES = [
  'Web Development', 'Mobile Development', 'Design & Creative',
  'Writing & Translation', 'Digital Marketing', 'Video & Animation',
  'Music & Audio', 'Data & Analytics', 'Business', 'Other',
];

const EditGig = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [gig, setGig] = useState(null);
  const [features, setFeatures] = useState(['']);
  const [tags, setTags] = useState(['']);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newImages, setNewImages] = useState([]);

  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/gigs/${id}`);
        setGig(data);
        setFeatures(data.features?.length ? data.features : ['']);
        setTags(data.tags?.length ? data.tags : ['']);
        reset({
          title: data.title, category: data.category, description: data.description,
          price: data.price, deliveryTime: data.deliveryTime, revisions: data.revisions,
        });
      } catch { toast.error('Gig not found'); navigate('/dashboard'); }
      finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => formData.append(k, v));
      newImages.forEach(img => formData.append('images', img));
      formData.append('features', JSON.stringify(features.filter(Boolean)));
      formData.append('tags', JSON.stringify(tags.filter(Boolean)));

      await api.put(`/gigs/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Gig updated!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update gig');
    } finally { setSaving(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600" /></div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Edit Gig</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">Basic Information</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input {...register('title', { required: true })} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select {...register('category', { required: true })} className="input-field">
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea {...register('description', { required: true })} rows={5} className="input-field resize-none" />
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Pricing & Delivery</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
              <input {...register('price')} type="number" min="5" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Delivery (days)</label>
              <input {...register('deliveryTime')} type="number" min="1" className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Revisions</label>
              <input {...register('revisions')} type="number" min="0" className="input-field" />
            </div>
          </div>
        </div>

        <div className="card p-6 space-y-3">
          <h2 className="font-semibold text-gray-800">What's Included</h2>
          {features.map((f, i) => (
            <div key={i} className="flex gap-2">
              <input value={f} onChange={e => { const arr=[...features]; arr[i]=e.target.value; setFeatures(arr); }} className="input-field flex-1" />
              {features.length > 1 && <button type="button" onClick={() => setFeatures(features.filter((_,j)=>j!==i))} className="text-red-400 px-2">✕</button>}
            </div>
          ))}
          <button type="button" onClick={() => setFeatures([...features,''])} className="text-green-600 text-sm font-medium">+ Add</button>
        </div>

        <div className="card p-6 space-y-3">
          <h2 className="font-semibold text-gray-800">Update Images (optional)</h2>
          {gig?.images?.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              {gig.images.map((img, i) => (
                <img key={i} src={img} alt="" className="w-20 h-16 rounded object-cover border" />
              ))}
            </div>
          )}
          <input type="file" accept="image/*" multiple onChange={e => setNewImages(Array.from(e.target.files))} className="input-field" />
          <p className="text-xs text-gray-400">Uploading new images will replace the existing ones</p>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Saving...' : 'Save Changes'}</button>
        </div>
      </form>
    </div>
  );
};

export default EditGig;
