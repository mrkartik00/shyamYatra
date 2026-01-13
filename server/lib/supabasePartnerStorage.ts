import { supabaseAdmin } from './supabase';
import type { InsertPartnerRegistration, PartnerRegistration, UpdatePartnerRegistration, ServerPartnerRegistrationInput } from '@shared/schema';

interface PartnerStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  hotels: number;
  buses: number;
}

export class SupabasePartnerStorage {
  async create(data: ServerPartnerRegistrationInput): Promise<PartnerRegistration> {
    const { data: registration, error } = await supabaseAdmin
      .from('partner_registrations')
      .insert({
        user_id: data.userId,
        business_type: data.businessType,
        business_name: data.businessName,
        owner_name: data.ownerName,
        owner_phone: data.ownerPhone,
        owner_email: data.ownerEmail,
        gst_number: data.gstNumber,
        business_address: data.businessAddress,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        latitude: data.latitude,
        longitude: data.longitude,
        video_url: data.videoUrl || null,
        status: 'pending',
        submitted_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      throw new Error(`Failed to create partner registration: ${error.message}`);
    }

    return this.mapToPartnerRegistration(registration);
  }

  async getAll(filters?: { status?: string; type?: string }): Promise<PartnerRegistration[]> {
    let query = supabaseAdmin
      .from('partner_registrations')
      .select('*')
      .order('submitted_at', { ascending: false });

    if (filters?.status && filters.status !== 'all') {
      query = query.eq('status', filters.status);
    }
    if (filters?.type && filters.type !== 'all') {
      query = query.eq('business_type', filters.type);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Supabase select error:', error);
      throw new Error(`Failed to fetch partner registrations: ${error.message}`);
    }

    return (data || []).map(this.mapToPartnerRegistration);
  }

  async getByUserId(userId: string): Promise<PartnerRegistration[]> {
    const { data, error } = await supabaseAdmin
      .from('partner_registrations')
      .select('*')
      .eq('user_id', userId)
      .order('submitted_at', { ascending: false });

    if (error) {
      console.error('Supabase select error:', error);
      throw new Error(`Failed to fetch user registrations: ${error.message}`);
    }

    return (data || []).map(this.mapToPartnerRegistration);
  }

  async getById(id: string): Promise<PartnerRegistration | null> {
    const { data, error } = await supabaseAdmin
      .from('partner_registrations')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      console.error('Supabase select error:', error);
      throw new Error(`Failed to fetch partner registration: ${error.message}`);
    }

    return this.mapToPartnerRegistration(data);
  }

  async update(id: string, data: UpdatePartnerRegistration): Promise<PartnerRegistration | null> {
    const { data: updated, error } = await supabaseAdmin
      .from('partner_registrations')
      .update({
        status: data.status,
        admin_notes: data.adminNotes,
        reviewed_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Supabase update error:', error);
      throw new Error(`Failed to update partner registration: ${error.message}`);
    }

    return this.mapToPartnerRegistration(updated);
  }

  async delete(id: string): Promise<PartnerRegistration | null> {
    const { data: deleted, error } = await supabaseAdmin
      .from('partner_registrations')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Supabase delete error:', error);
      throw new Error(`Failed to delete partner registration: ${error.message}`);
    }

    return this.mapToPartnerRegistration(deleted);
  }

  async getStats(): Promise<PartnerStats> {
    const { data, error } = await supabaseAdmin
      .from('partner_registrations')
      .select('status, business_type');

    if (error) {
      console.error('Supabase stats error:', error);
      throw new Error(`Failed to fetch stats: ${error.message}`);
    }

    const registrations = data || [];
    return {
      total: registrations.length,
      pending: registrations.filter(r => r.status === 'pending').length,
      approved: registrations.filter(r => r.status === 'approved').length,
      rejected: registrations.filter(r => r.status === 'rejected').length,
      hotels: registrations.filter(r => r.business_type === 'hotel').length,
      buses: registrations.filter(r => r.business_type === 'bus').length,
    };
  }

  private mapToPartnerRegistration(row: any): PartnerRegistration {
    return {
      id: row.id,
      userId: row.user_id,
      businessType: row.business_type,
      businessName: row.business_name,
      ownerName: row.owner_name,
      ownerPhone: row.owner_phone,
      ownerEmail: row.owner_email,
      gstNumber: row.gst_number,
      businessAddress: row.business_address,
      city: row.city,
      state: row.state,
      pincode: row.pincode,
      latitude: row.latitude,
      longitude: row.longitude,
      videoUrl: row.video_url,
      status: row.status,
      adminNotes: row.admin_notes,
      submittedAt: new Date(row.submitted_at),
      reviewedAt: row.reviewed_at ? new Date(row.reviewed_at) : null,
    };
  }
}

export const supabasePartnerStorage = new SupabasePartnerStorage();
