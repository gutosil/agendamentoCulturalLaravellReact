<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Event;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class CategoryEventsSeeder extends Seeder
{
    public function run(): void
    {
        $organizer = User::where('email', 'organizador@agenda.test')->firstOrFail();
        $categories = Category::pluck('id', 'name');

        $examples = [
            'Música' => [
                ['Show Vozes do Cerrado', 'Praça do Rádio Clube', '19:00', 'Apresentação de artistas locais em uma noite dedicada à música sul-mato-grossense.', 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=900', 'gratuito', null],
                ['Roda de Viola Campo-grandense', 'Orla Morena', '18:30', 'Encontro musical ao ar livre com violeiros e repertório regional.', 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=900', 'gratuito', null],
                ['Festival de Jazz da Cidade', 'Armazém Cultural', '20:00', 'Apresentações de jazz e música instrumental com músicos convidados.', 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=900', 'pago', 30],
            ],
            'Gastronomia' => [
                ['Sabores da Feira Central', 'Feira Central', '18:00', 'Uma seleção de pratos e sabores tradicionais preparada por comerciantes locais.', 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900', 'gratuito', null],
                ['Festival de Sobá e Cultura', 'Mercadão Municipal', '11:00', 'Celebração da culinária regional com degustações e histórias da cultura de Campo Grande.', 'https://images.unsplash.com/photo-1555126634-323283e090fa?w=900', 'gratuito', null],
                ['Oficina de Culinária Pantaneira', 'Armazém Cultural', '15:00', 'Atividade prática com ingredientes e receitas inspiradas na gastronomia pantaneira.', 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=900', 'pago', 25],
            ],
            'Exposição' => [
                ['Fotografia: Paisagens do Pantanal', 'Museu da Imagem e do Som', '14:00', 'Exposição fotográfica sobre a natureza, os rios e a vida no Pantanal.', 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900', 'gratuito', null],
                ['Mostra de Arte Regional', 'Casa de Cultura', '10:00', 'Trabalhos de artistas locais que retratam a cultura e as paisagens de Mato Grosso do Sul.', 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?w=900', 'gratuito', null],
                ['Feira de Artes Visuais', 'Praça Ary Coelho', '09:00', 'Artistas e artesãos apresentam trabalhos autorais em uma feira aberta ao público.', 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=900', 'gratuito', null],
            ],
            'Turismo' => [
                ['Passeio guiado pela Orla Morena', 'Orla Morena', '08:00', 'Caminhada guiada para conhecer a história e os espaços culturais da região.', 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900', 'gratuito', null],
                ['Roteiro cultural da Avenida Afonso Pena', 'Praça Ary Coelho', '09:00', 'Um passeio por pontos históricos e culturais do centro de Campo Grande.', 'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=900', 'gratuito', null],
                ['Manhã de natureza no Parque das Nações', 'Parque das Nações Indígenas', '07:30', 'Visita guiada para apreciar a natureza e conhecer o parque mais conhecido da cidade.', 'https://images.unsplash.com/photo-1472396961693-142e6e269027?w=900', 'gratuito', null],
            ],
            'Esportes' => [
                ['Pedal pela Avenida Afonso Pena', 'Praça do Rádio Clube', '07:00', 'Passeio ciclístico em grupo por vias e pontos conhecidos da cidade.', 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=900', 'gratuito', null],
                ['Corrida no Parque dos Poderes', 'Parque dos Poderes', '06:30', 'Corrida aberta para diferentes níveis, com percurso sinalizado e ponto de encontro no parque.', 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=900', 'pago', 20],
                ['Aula aberta de alongamento no parque', 'Parque das Nações Indígenas', '08:00', 'Atividade leve ao ar livre, aberta à comunidade e indicada para iniciantes.', 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=900', 'gratuito', null],
            ],
            'Teatro' => [
                ['Teatro para toda a família', 'Centro Cultural José Octávio Guizzo', '16:00', 'Espetáculo teatral para crianças e adultos com artistas da cena local.', 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=900', 'pago', 20],
                ['Noite de improviso no Centro Cultural', 'Centro Cultural José Octávio Guizzo', '19:30', 'Apresentação de teatro de improviso com participação do público.', 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=900', 'gratuito', null],
                ['Contação de histórias e teatro de bonecos', 'Casa de Cultura', '15:00', 'Tarde de histórias e teatro de bonecos para crianças e suas famílias.', 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=900', 'gratuito', null],
            ],
        ];

        foreach ($examples as $categoryName => $categoryEvents) {
            $categoryId = $categories[$categoryName] ?? null;

            if (! $categoryId) {
                continue;
            }

            $publishedCount = Event::query()
                ->where('category_id', $categoryId)
                ->where('status', 'aprovado')
                ->whereDate('event_date', '>=', today())
                ->count();

            foreach ($categoryEvents as $index => [$title, $venue, $time, $description, $image, $ticketType, $ticketPrice]) {
                if ($publishedCount >= 3) {
                    break;
                }

                $event = Event::firstOrCreate(
                    ['title' => $title],
                    [
                        'organizer_id' => $organizer->id,
                        'category_id' => $categoryId,
                        'title' => $title,
                        'description' => $description,
                        'event_date' => today()->addDays($index + 2),
                        'event_time' => $time,
                        'event_end_time' => Carbon::parse($time)->addHour()->format('H:i:s'),
                        'venue' => $venue,
                        'address' => 'Campo Grande - MS',
                        'image' => $image,
                        'images' => [$image],
                        'ticket_type' => $ticketType,
                        'ticket_price' => $ticketPrice,
                        'price' => $ticketType === 'gratuito'
                            ? 'Gratuito'
                            : 'R$ '.number_format((float) $ticketPrice, 2, ',', '.'),
                        'status' => 'aprovado',
                    ],
                );

                if (
                    $event->category_id === $categoryId
                    && $event->status === 'aprovado'
                    && $event->event_date->greaterThanOrEqualTo(today())
                    && $event->wasRecentlyCreated
                ) {
                    $publishedCount++;
                }
            }
        }
    }
}
