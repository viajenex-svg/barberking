import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function GET() {
  try {
    const supabase = createClient(supabaseUrl, supabaseKey);

    const results: Record<string, string> = {};

    // Check if tables exist by trying to select from them
    const { error: barbersCheck } = await supabase
      .from("barbers")
      .select("id")
      .limit(1);

    if (barbersCheck) {
      // Tables don't exist - return instructions
      return NextResponse.json(
        {
          success: false,
          message:
            "O banco de dados precisa ser configurado. Siga estas etapas:",
          steps: [
            "1. Acesse https://supabase.com/dashboard/project/mafdbllaggkebtkpwvtp/sql/new",
            "2. Cole o conteúdo do arquivo 'supabase/schema.sql'",
            "3. Clique em 'Run' para executar o SQL",
            "4. Após executar, recarregue esta página",
          ],
          error: barbersCheck.message,
        },
        { status: 500 }
      );
    }

    // Seed barbers if empty
    const { count: barberCount } = await supabase
      .from("barbers")
      .select("*", { count: "exact", head: true });

    if (barberCount === 0) {
      const { error: seedError } = await supabase.from("barbers").insert([
        {
          id: "b1",
          name: "Ricardo Silva",
          photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=face",
          bio: "Mestre barbeiro com 15 anos de experiência.",
          specialties: ["Degradê", "Barba Tradicional", "Corte Clássico"],
          rating: 4.9,
        },
        {
          id: "b2",
          name: "Thiago Santos",
          photo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop&crop=face",
          bio: "Especialista em cortes modernos.",
          specialties: ["Degradê Americano", "Corte Moderno", "Barba Desenhada"],
          rating: 4.8,
        },
        {
          id: "b3",
          name: "Lucas Oliveira",
          photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop&crop=face",
          bio: "Expert em cortes undercut e pompadour.",
          specialties: ["Undercut", "Pompadour", "Hidratação Capilar"],
          rating: 4.7,
        },
        {
          id: "b4",
          name: "Felipe Costa",
          photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop&crop=face",
          bio: "Especialista em barboterapia.",
          specialties: ["Barboterapia", "Corte Infantil", "Hot Towel Shave"],
          rating: 4.9,
        },
      ]);
      results.barbers = seedError ? `Erro: ${seedError.message}` : "Populados ✓";
    } else {
      results.barbers = `${barberCount} já existentes`;
    }

    // Seed services if empty
    const { count: serviceCount } = await supabase
      .from("services")
      .select("*", { count: "exact", head: true });

    if (serviceCount === 0) {
      const services = [
        { id: "s1", name: "Corte Degradê", description: "Corte degradê moderno com máquina e tesoura.", price: 55, duration: 40, image: "https://images.unsplash.com/photo-1599351431202-1e0f5e07a2a0?w=600&h=400&fit=crop", category: "cortes" },
        { id: "s2", name: "Corte Tradicional", description: "Corte clássico com tesoura e máquina.", price: 45, duration: 30, image: "https://images.unsplash.com/photo-1596728325488-58c87691e1af?w=600&h=400&fit=crop", category: "cortes" },
        { id: "s3", name: "Barba Completa", description: "Aparação e modelagem de barba com navalha.", price: 35, duration: 25, image: "https://images.unsplash.com/photo-1621607512214-68297480165e?w=600&h=400&fit=crop", category: "barba" },
        { id: "s4", name: "Barba Desenhada", description: "Barba com design personalizado.", price: 40, duration: 30, image: "https://images.unsplash.com/photo-1621607512214-68297480165e?w=600&h=400&fit=crop", category: "barba" },
        { id: "s5", name: "Corte + Barba", description: "Combo completo: corte + barba com toalha quente.", price: 75, duration: 60, image: "https://images.unsplash.com/photo-1596728325488-58c87691e1af?w=600&h=400&fit=crop", category: "combos" },
        { id: "s6", name: "Hot Towel Shave", description: "Barbear clássico com navalha e toalhas quentes.", price: 65, duration: 45, image: "https://images.unsplash.com/photo-1585747861115-7f2b89a6c183?w=600&h=400&fit=crop", category: "barba" },
        { id: "s7", name: "Hidratação Capilar", description: "Tratamento hidratante com produtos importados.", price: 50, duration: 35, image: "https://images.unsplash.com/photo-1560869713-7d0a29430803?w=600&h=400&fit=crop", category: "tratamentos" },
        { id: "s8", name: "Corte Infantil", description: "Corte infantil com atendimento lúdico.", price: 40, duration: 30, image: "https://images.unsplash.com/photo-1596728325488-58c87691e1af?w=600&h=400&fit=crop", category: "cortes" },
        { id: "s9", name: "Sobrancelha", description: "Design de sobrancelha masculina.", price: 20, duration: 15, image: "https://images.unsplash.com/photo-1621607512214-68297480165e?w=600&h=400&fit=crop", category: "extras" },
        { id: "s10", name: "Combo Premium", description: "Corte + Barba + Hidratação + Sobrancelha.", price: 120, duration: 90, image: "https://images.unsplash.com/photo-1596728325488-58c87691e1af?w=600&h=400&fit=crop", category: "combos" },
      ];
      const { error: seedError } = await supabase.from("services").insert(services);
      results.services = seedError ? `Erro: ${seedError.message}` : "Populados ✓";
    } else {
      results.services = `${serviceCount} já existentes`;
    }

    // Sample appointments
    const { count: aptCount } = await supabase
      .from("appointments")
      .select("*", { count: "exact", head: true });

    if (aptCount === 0) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date();
      dayAfter.setDate(dayAfter.getDate() + 2);
      const fmt = (d: Date) => d.toISOString().split("T")[0];

      const samples = [
        { id: "apt_sample_1", barber_id: "b1", barber_name: "Ricardo Silva", service_id: "s1", service_name: "Corte Degradê", service_price: 55, service_duration: 40, client_name: "Carlos Almeida", client_phone: "(11) 99999-8888", client_email: "carlos@email.com", date: fmt(tomorrow), time: "09:00", status: "confirmed", notes: "" },
        { id: "apt_sample_2", barber_id: "b2", barber_name: "Thiago Santos", service_id: "s5", service_name: "Corte + Barba", service_price: 75, service_duration: 60, client_name: "Pedro Mendes", client_phone: "(11) 97777-6666", client_email: "pedro@email.com", date: fmt(tomorrow), time: "10:00", status: "confirmed", notes: "" },
        { id: "apt_sample_3", barber_id: "b3", barber_name: "Lucas Oliveira", service_id: "s2", service_name: "Corte Tradicional", service_price: 45, service_duration: 30, client_name: "Marcos Paulo", client_phone: "(11) 95555-4444", client_email: "marcos@email.com", date: fmt(dayAfter), time: "14:00", status: "confirmed", notes: "" },
      ];
      const { error: seedError } = await supabase.from("appointments").insert(samples);
      results.appointments = seedError ? `Erro: ${seedError.message}` : "Populados ✓";
    } else {
      results.appointments = `${aptCount} já existentes`;
    }

    return NextResponse.json({
      success: true,
      message: "Configuração concluída!",
      data: results,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
