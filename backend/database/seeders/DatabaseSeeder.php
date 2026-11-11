<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Event;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            ['name' => 'Organizador Demonstração', 'email' => 'organizador@agenda.test', 'role' => 'organizador'],
            ['name' => 'Curador Demonstração', 'email' => 'curador@agenda.test', 'role' => 'curador'],
            ['name' => 'Administrador Demonstração', 'email' => 'admin@agenda.test', 'role' => 'administrador'],
        ] as $account) {
            User::updateOrCreate(
                ['email' => $account['email']],
                [...$account, 'password' => Hash::make('password')],
            );
        }

        $categories = collect(['Música', 'Gastronomia', 'Exposição', 'Turismo', 'Esportes', 'Teatro'])
            ->mapWithKeys(fn (string $name) => [$name => Category::firstOrCreate(['name' => $name])]);

        $organizer = User::where('email', 'organizador@agenda.test')->firstOrFail();
        $examples = [
            ['Festival de Inverno', 'Música', 'Parque das Nações Indígenas', '18:00', 'Gratuito', 'Uma noite especial com apresentações musicais, artistas regionais e muita cultura sul-mato-grossense.', 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=900', 'aprovado'],
            ['Feira Central', 'Gastronomia', 'Feira Central', '19:00', 'Gratuito', 'Conheça os sabores tradicionais e a gastronomia regional de Campo Grande.', 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900', 'aprovado'],
            ['Exposição de Arte Regional', 'Exposição', 'Casa de Cultura', '14:00', 'Pago - consulte a organização', 'Uma exposição dedicada aos artistas e à identidade cultural de Mato Grosso do Sul.', 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=900', 'pendente'],
            ['Passeio no Bioparque', 'Turismo', 'Bioparque Pantanal', '09:00', 'Gratuito', 'Uma experiência para conhecer a biodiversidade e a natureza do Pantanal.', 'https://images.unsplash.com/photo-1472396961693-142e6e269027?w=900', 'aprovado'],
            ['Sons do Cerrado', 'Música', 'Praça do Rádio Clube', '20:00', 'Gratuito', 'Show ao ar livre com artistas independentes de Campo Grande e repertório inspirado no Centro-Oeste.', 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900', 'aprovado'],
            ['Sabores do Mato Grosso do Sul', 'Gastronomia', 'Armazém Cultural', '11:00', 'Gratuito', 'Encontro gastronômico com pratos regionais, produtos locais e opções para toda a família.', 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900', 'aprovado'],
            ['Cinema no Parque', 'Teatro', 'Parque das Nações Indígenas', '19:30', 'Gratuito', 'Sessão especial de cinema brasileiro ao ar livre, com conversa após a exibição.', 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=900', 'aprovado'],
            ['Feira de Artesanato da Praça', 'Exposição', 'Praça Ary Coelho', '09:00', 'Gratuito', 'Artesãos locais apresentam cerâmica, bordados, acessórios e peças autorais.', 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=900', 'aprovado'],
            ['Corrida e Caminhada pela Cidade', 'Esportes', 'Parque dos Poderes', '07:00', 'Pago - consulte a organização', 'Atividade esportiva aberta a diferentes idades, com percursos de caminhada e corrida.', 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=900', 'aprovado'],
            ['Roteiro Histórico do Centro', 'Turismo', 'Praça do Rádio Clube', '08:30', 'Gratuito', 'Passeio guiado pelos espaços históricos e arquitetônicos do centro de Campo Grande.', 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=900', 'aprovado'],
            ['Oficina de Teatro para Iniciantes', 'Teatro', 'Centro Cultural José Octávio Guizzo', '15:00', 'Gratuito', 'Vivência introdutória de expressão corporal e jogos teatrais com artistas da cidade.', 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=900', 'aprovado'],
            ['Encontro de Fotografia do Pantanal', 'Exposição', 'Museu da Imagem e do Som', '16:00', 'Gratuito', 'Mostra fotográfica e bate-papo sobre natureza, território e cultura pantaneira.', 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900', 'reprovado'],
        ];

        foreach ($examples as $index => [$title, $category, $venue, $time, $price, $description, $image, $status]) {
            Event::firstOrCreate(
                ['title' => $title],
                [
                    'organizer_id' => $organizer->id,
                    'category_id' => $categories[$category]->id,
                    'title' => $title,
                    'description' => $description,
                    'event_date' => today()->addDays(1 + ($index * 3)),
                    'event_time' => $time,
                    'venue' => $venue,
                    'address' => 'Campo Grande - MS',
                    'image' => $image,
                    'price' => $price,
                    'status' => $status,
                ],
            );
        }
    }
}
