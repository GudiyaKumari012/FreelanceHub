import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../utils/api';
import toast from 'react-hot-toast';

const CATEGORIES = [
  'Web Development', 'Mobile Development', 'Design & Creative',
  'Writing & Translation', 'Digital Marketing', 'Video & Animation',
  'Music & Audio', 'Data & Analytics', 'Business', 'Other',
];

const CreateGig = () => {
  const navigate = useNavigate();
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [features, setFeatures] = useState(['']);
  const [tags, setTags] = useState(['']);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
    setPreviews(files.map(f => URL.createObjectURL(f)));
  };

  const addFeature = () => setFeatures([...features, '']);
  const updateFeature = (i, val) => { const f = [...features]; f[i] = val; setFeatures(f); };
  const removeFeature = (i) => setFeatures(features.filter((_, idx) => idx !== i));

  const addTag = () => setTags([...tags, '']);
  const updateTag = (i, val) => { const t = [...tags]; t[i] = val; setTags(t); };
  const removeTag = (i) => setTags(tags.filter((_, idx) => idx !== i));

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => formData.append(k, v));
      images.forEach(img => formData.append('images', img));
      formData.append('features', JSON.stringify(features.filter(Boolean)));
      formData.append('tags', JSON.stringify(tags.filter(Boolean)));

      await api.post('/gigs', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Gig created successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create gig');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Create a New Gig</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-800 text-lg">Basic Information</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input
              {...register('title', { required: 'Title is required', minLength: { value: 10, message: 'Min 10 characters' } })}
              placeholder="I will create a professional website for your business"
              className="input-field"
            />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <select {...register('category', { required: 'Category is required' })} className="input-field">
              <option value="">Select a category</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea
              {...register('description', { required: 'Description is required', minLength: { value: 50, message: 'Min 50 characters' } })}
              rows={5}
              placeholder="Describe your service in detail..."
              className="input-field resize-none"
            />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
          </div>
        </div>

        {/* Pricing & Delivery */}
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-800 text-lg">Pricing & Delivery</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price ($) *</label>
              <input
                {...register('price', { required: true, min: { value: 5, message: 'Min $5' } })}
                type="number" min="5" placeholder="50"
                className="input-field"
              />
              {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price.message || 'Required'}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Delivery (days) *</label>
              <input
                {...register('deliveryTime', { required: true, min: { value: 1, message: 'Min 1 day' } })}
                type="number" min="1" placeholder="3"
                className="input-field"
              />
              {errors.deliveryTime && <p className="text-red-500 text-xs mt-1">{errors.deliveryTime.message || 'Required'}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Revisions</label>
              <input
                {...register('revisions')}
                type="number" min="0" defaultValue="1"
                className="input-field"
              />
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="card p-6 space-y-3">
          <h2 className="font-semibold text-gray-800 text-lg">What's Included</h2>
          {features.map((f, i) => (
            <div key={i} className="flex gap-2">
              <input
                value={f}
                onChange={(e) => updateFeature(i, e.target.value)}
                placeholder="e.g. Source code delivery"
                className="input-field flex-1"
              />
              {features.length > 1 && (
                <button type="button" onClick={() => removeFeature(i)} className="text-red-400 hover:text-red-600 px-2">✕</button>
              )}
            </div>
          ))}
          <button type="button" onClick={addFeature} className="text-green-600 text-sm font-medium hover:text-green-700">
            + Add Feature
          </button>
        </div>

        {/* Tags */}
        <div className="card p-6 space-y-3">
          <h2 className="font-semibold text-gray-800 text-lg">Tags</h2>
          <div className="grid grid-cols-2 gap-2">
            {tags.map((t, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={t}
                  onChange={(e) => updateTag(i, e.target.value)}
                  placeholder="e.g. react"
                  className="input-field flex-1"
                />
                {tags.length > 1 && (
                  <button type="button" onClick={() => removeTag(i)} className="text-red-400 hover:text-red-600 px-2">✕</button>
                )}
              </div>
            ))}
          </div>
          <button type="button" onClick={addTag} className="text-green-600 text-sm font-medium hover:text-green-700">
            + Add Tag
          </button>
        </div>

        {/* Images */}
        <div className="card p-6 space-y-3">
          <h2 className="font-semibold text-gray-800 text-lg">Gig Images (up to 5)</h2>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center">
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="hidden"
              id="images"
            />
            <label htmlFor="images" className="cursor-pointer">
              <div className="text-4xl mb-2">📷</div>
              <p className="text-gray-600 font-medium">Click to upload images</p>
              <p className="text-gray-400 text-sm mt-1">PNG, JPG up to 5MB each</p>
            </label>
          </div>
          {previews.length > 0 && (
            <div className="flex gap-3 flex-wrap">
              {previews.map((p, i) => (
                <img key={i} src={p} alt="" className="w-24 h-20 object-cover rounded-lg border" />
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary flex-1">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? 'Creating...' : 'Create Gig'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateGig;
