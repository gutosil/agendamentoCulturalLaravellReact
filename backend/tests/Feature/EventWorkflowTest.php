<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Event;
use App\Models\User;
use Database\Seeders\CategoryEventsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class EventWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_agenda_only_returns_approved_future_events(): void
    {
        $this->seed();

        $response = $this->getJson('/api/events')->assertOk();

        foreach ($response->json('data') as $event) {
            $this->assertSame('aprovado', $event['status']);
        }
    }

    public function test_organizer_submission_stays_pending_until_a_curator_approves_it(): void
    {
        $organizer = User::factory()->create(['role' => 'organizador']);
        $curator = User::factory()->create(['role' => 'curador']);
        $category = Category::create(['name' => 'Música']);

        $created = $this->actingAs($organizer, 'sanctum')->postJson('/api/events', [
            'title' => 'Show no parque',
            'category_id' => $category->id,
            'description' => 'Evento de teste',
            'date' => today()->addDays(5)->toDateString(),
            'time' => '18:30',
            'end_time' => '20:30',
            'venue' => 'Parque',
            'address' => 'Campo Grande - MS',
            'images' => ['https://example.test/evento.jpg'],
            'ticket_type' => 'gratuito',
        ])->assertCreated()->assertJsonPath('data.status', 'pendente');
        $created->assertJsonPath('data.end_time', '20:30')
            ->assertJsonPath('data.images.0', 'https://example.test/evento.jpg')
            ->assertJsonPath('data.price', 'Gratuito');

        $eventId = $created->json('data.id');
        $this->actingAs($curator->refresh(), 'sanctum')
            ->postJson("/api/events/{$eventId}/decision", ['decision' => 'aprovado'])
            ->assertOk()
            ->assertJsonPath('event.status', 'aprovado');
    }

    public function test_administrator_can_create_events(): void
    {
        $administrator = User::factory()->create(['role' => 'administrador']);
        $category = Category::create(['name' => 'Exposicao']);

        $this->actingAs($administrator, 'sanctum')
            ->postJson('/api/events', [
                'title' => 'Evento do administrador',
                'category_id' => $category->id,
                'description' => 'Evento criado pelo administrador',
                'date' => today()->addDays(5)->toDateString(),
                'time' => '18:00',
                'end_time' => '20:00',
                'venue' => 'Museu',
                'address' => 'Campo Grande - MS',
                'images' => ['https://example.test/admin-evento.jpg'],
                'ticket_type' => 'gratuito',
            ])
            ->assertCreated()
            ->assertJsonPath('data.status', 'pendente')
            ->assertJsonPath('data.organizer_id', $administrator->id);
    }

    public function test_only_curators_and_administrators_can_review_events(): void
    {
        $organizer = User::factory()->create(['role' => 'organizador']);
        $category = Category::create(['name' => 'Teatro']);
        $event = Event::create([
            'organizer_id' => $organizer->id,
            'category_id' => $category->id,
            'title' => 'Peça de teatro',
            'description' => 'Evento de teste',
            'event_date' => today()->addDays(3),
            'event_time' => '18:30',
            'venue' => 'Teatro',
            'address' => 'Campo Grande - MS',
            'price' => 'Gratuito',
        ]);

        $this->actingAs($organizer, 'sanctum')
            ->postJson("/api/events/{$event->id}/decision", ['decision' => 'aprovado'])
            ->assertForbidden();
    }

    public function test_rejected_event_requires_a_reason_and_can_be_resubmitted_by_its_organizer(): void
    {
        $organizer = User::factory()->create(['role' => 'organizador']);
        $curator = User::factory()->create(['role' => 'curador']);
        $category = Category::create(['name' => 'Teatro']);
        $event = Event::create([
            'organizer_id' => $organizer->id,
            'category_id' => $category->id,
            'title' => 'Peça de teatro',
            'description' => 'Evento de teste',
            'event_date' => today()->addDays(3),
            'event_time' => '18:30',
            'venue' => 'Teatro',
            'address' => 'Campo Grande - MS',
            'price' => 'Gratuito',
        ]);
        $decisionUrl = "/api/events/{$event->id}/decision";

        $this->actingAs($curator, 'sanctum')
            ->postJson($decisionUrl, ['decision' => 'reprovado'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('reason');

        $this->postJson($decisionUrl, ['decision' => 'reprovado', 'reason' => 'Informe o endereço completo.'])
            ->assertOk()
            ->assertJsonPath('event.status', 'reprovado')
            ->assertJsonPath('event.rejection_reason', 'Informe o endereço completo.');

        $this->actingAs($organizer, 'sanctum')
            ->putJson("/api/events/{$event->id}", [
                'title' => 'Peça de teatro atualizada',
                'category_id' => $category->id,
                'description' => 'Evento de teste corrigido',
                'date' => today()->addDays(4)->toDateString(),
                'time' => '19:00',
                'end_time' => '21:00',
                'venue' => 'Teatro Municipal',
                'address' => 'Rua Central, Campo Grande - MS',
                'images' => ['https://example.test/teatro.jpg'],
                'ticket_type' => 'gratuito',
            ])
            ->assertOk()
            ->assertJsonPath('data.status', 'pendente')
            ->assertJsonPath('data.title', 'Peça de teatro atualizada');
    }

    public function test_admin_can_manage_categories_and_curator_accounts(): void
    {
        $admin = User::factory()->create(['role' => 'administrador']);

        $category = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/categories', ['name' => 'Dança'])
            ->assertCreated()
            ->json();

        $this->putJson("/api/categories/{$category['id']}", ['name' => 'Dança Regional'])
            ->assertOk()
            ->assertJsonPath('name', 'Dança Regional');

        $this->postJson('/api/curators', [
            'name' => 'Curadora Teste',
            'email' => 'curadora-crud@example.test',
            'password' => 'senha-segura-123',
        ])->assertCreated();

        $curator = $this->getJson('/api/curators')
            ->assertOk()
            ->assertJsonFragment(['email' => 'curadora-crud@example.test'])
            ->json('0');

        $this->putJson("/api/curators/{$curator['id']}", [
            'name' => 'Curadora Atualizada',
            'email' => 'curadora-atualizada@example.test',
        ])->assertOk()->assertJsonPath('user.name', 'Curadora Atualizada');

        $this->deleteJson("/api/curators/{$curator['id']}")->assertOk();
        $this->deleteJson("/api/categories/{$category['id']}")->assertOk();
    }

    public function test_categories_with_events_cannot_be_deleted(): void
    {
        $admin = User::factory()->create(['role' => 'administrador']);
        $organizer = User::factory()->create(['role' => 'organizador']);
        $category = Category::create(['name' => 'Cultura']);
        Event::create([
            'organizer_id' => $organizer->id,
            'category_id' => $category->id,
            'title' => 'Mostra Cultural',
            'description' => 'Evento de teste.',
            'event_date' => today()->addDays(3),
            'event_time' => '19:00',
            'venue' => 'Centro Cultural',
            'address' => 'Campo Grande - MS',
            'price' => 'Gratuito',
        ]);

        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/categories/{$category->id}")
            ->assertUnprocessable()
            ->assertJsonPath('message', 'Esta categoria possui eventos e não pode ser removida.');
    }

    public function test_event_owner_can_edit_and_delete_unapproved_events_but_not_approved_ones(): void
    {
        $organizer = User::factory()->create(['role' => 'organizador']);
        $category = Category::create(['name' => 'Cinema']);
        $event = Event::create([
            'organizer_id' => $organizer->id,
            'category_id' => $category->id,
            'title' => 'Sessão ao ar livre',
            'description' => 'Filme regional.',
            'event_date' => today()->addDays(3),
            'event_time' => '19:30',
            'venue' => 'Praça',
            'address' => 'Campo Grande - MS',
            'price' => 'Gratuito',
        ]);

        $this->actingAs($organizer, 'sanctum')
            ->putJson("/api/events/{$event->id}", [
                'title' => 'Cinema na praça',
                'category_id' => $category->id,
                'description' => 'Filme regional.',
                'date' => today()->addDays(4)->toDateString(),
                'time' => '20:00',
                'end_time' => '22:00',
                'venue' => 'Praça Central',
                'address' => 'Campo Grande - MS',
                'images' => ['https://example.test/cinema.jpg'],
                'ticket_type' => 'gratuito',
            ])
            ->assertOk()
            ->assertJsonPath('data.title', 'Cinema na praça');

        $event->refresh()->update(['status' => 'aprovado']);

        $this->putJson("/api/events/{$event->id}", [
            'title' => 'Cinema na praça',
            'category_id' => $category->id,
            'description' => 'Filme regional.',
            'date' => today()->addDays(4)->toDateString(),
            'time' => '20:00',
            'end_time' => '22:00',
            'venue' => 'Praça Central',
            'address' => 'Campo Grande - MS',
            'images' => ['https://example.test/cinema.jpg'],
            'ticket_type' => 'gratuito',
        ])->assertUnprocessable();

        $this->deleteJson("/api/events/{$event->id}")->assertUnprocessable();
    }

    public function test_login_issues_session_cookies_instead_of_exposing_an_api_token(): void
    {
        $this->getJson('/api/session')->assertOk()->assertJsonPath('user', null);

        $user = User::factory()->create([
            'email' => 'cookie-login@example.test',
            'password' => 'password',
            'role' => 'organizador',
        ]);

        $response = $this->withHeaders([
            'Origin' => 'http://localhost:5173',
            'Referer' => 'http://localhost:5173/',
        ])->postJson('/api/login', [
            'email' => 'cookie-login@example.test',
            'password' => 'password',
        ])->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonMissingPath('token');

        $response->assertCookie('agenda-cultural-session');
    }

    public function test_seeded_administrator_can_log_in_with_the_documented_demo_password(): void
    {
        $this->seed();

        foreach (['organizador@agenda.test', 'curador@agenda.test', 'admin@agenda.test'] as $email) {
            $user = User::where('email', $email)->firstOrFail();
            $this->assertTrue(Hash::check('password', $user->password));
        }

        $this->withHeaders([
            'Origin' => 'http://localhost:5173',
            'Referer' => 'http://localhost:5173/',
        ])->postJson('/api/login', [
            'email' => 'admin@agenda.test',
            'password' => 'password',
        ])->assertOk()->assertJsonPath('user.role', 'administrador');
    }

    public function test_public_organizer_registration_creates_an_authenticated_organizer(): void
    {
        $this->withHeaders([
            'Origin' => 'http://localhost:5173',
            'Referer' => 'http://localhost:5173/',
        ])->postJson('/api/register', [
            'name' => 'Organizadora Nova',
            'email' => 'nova-organizadora@example.test',
            'password' => 'senha-segura-123',
            'password_confirmation' => 'senha-segura-123',
        ])->assertCreated()
            ->assertJsonPath('user.role', 'organizador')
            ->assertJsonPath('user.name', 'Organizadora Nova')
            ->assertCookie('agenda-cultural-session');

        $this->assertDatabaseHas('users', [
            'email' => 'nova-organizadora@example.test',
            'role' => 'organizador',
            'is_active' => true,
        ]);
    }

    public function test_registration_rejects_mismatched_password_confirmation(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Organizadora Nova',
            'email' => 'nova-organizadora@example.test',
            'password' => 'senha-segura-123',
            'password_confirmation' => 'senha-diferente',
        ])->assertUnprocessable()->assertJsonValidationErrors('password');
    }

    public function test_admin_can_deactivate_curators_and_disabled_curators_lose_access(): void
    {
        $admin = User::factory()->create(['role' => 'administrador']);
        $curator = User::factory()->create([
            'role' => 'curador',
            'password' => 'password',
        ]);
        $category = Category::create(['name' => 'Dança']);
        $pending = Event::create([
            'organizer_id' => User::factory()->create(['role' => 'organizador'])->id,
            'category_id' => $category->id,
            'title' => 'Dança regional',
            'description' => 'Apresentação cultural.',
            'event_date' => today()->addDays(3),
            'event_time' => '19:00',
            'venue' => 'Praça',
            'address' => 'Campo Grande - MS',
            'price' => 'Gratuito',
        ]);

        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/curators/{$curator->id}/status", ['is_active' => false])
            ->assertOk()
            ->assertJsonPath('user.is_active', false);

        $this->actingAs($curator->refresh(), 'sanctum')
            ->getJson('/api/dashboard/events')
            ->assertForbidden();

        $publicEvents = $this->getJson('/api/events')->assertOk()->json('data');
        $this->assertNotContains($pending->title, array_column($publicEvents, 'title'));

        $this->postJson('/api/login', [
            'email' => $curator->email,
            'password' => 'password',
        ])->assertUnprocessable();
    }

    public function test_paid_events_require_a_price_and_a_valid_end_time(): void
    {
        $organizer = User::factory()->create(['role' => 'organizador']);
        $category = Category::create(['name' => 'Música']);
        $payload = [
            'title' => 'Show no teatro',
            'category_id' => $category->id,
            'description' => 'Evento de teste',
            'date' => today()->addDays(5)->toDateString(),
            'time' => '18:30',
            'end_time' => '18:00',
            'venue' => 'Teatro',
            'address' => 'Campo Grande - MS',
            'images' => ['https://example.test/show.jpg'],
            'ticket_type' => 'pago',
        ];

        $this->actingAs($organizer, 'sanctum')
            ->postJson('/api/events', $payload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['end_time', 'ticket_price']);

        $payload['end_time'] = '21:00';
        $payload['ticket_price'] = '45.50';

        $this->postJson('/api/events', $payload)
            ->assertCreated()
            ->assertJsonPath('data.ticket_type', 'pago')
            ->assertJsonPath('data.ticket_price', '45.50')
            ->assertJsonPath('data.price', 'R$ 45,50');
    }

    public function test_event_requires_at_least_one_image(): void
    {
        $organizer = User::factory()->create(['role' => 'organizador']);
        $category = Category::create(['name' => 'Música']);

        $this->actingAs($organizer, 'sanctum')
            ->postJson('/api/events', [
                'title' => 'Show no parque',
                'category_id' => $category->id,
                'description' => 'Evento de teste',
                'date' => today()->addDays(5)->toDateString(),
                'time' => '18:30',
                'end_time' => '20:30',
                'venue' => 'Parque',
                'address' => 'Campo Grande - MS',
                'ticket_type' => 'gratuito',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('images');
    }

    public function test_category_events_seeder_publishes_three_upcoming_events_per_category_idempotently(): void
    {
        $organizer = User::factory()->create([
            'email' => 'organizador@agenda.test',
            'role' => 'organizador',
        ]);
        foreach (['Música', 'Gastronomia', 'Exposição', 'Turismo', 'Esportes', 'Teatro'] as $name) {
            Category::create(['name' => $name]);
        }

        $this->seed(CategoryEventsSeeder::class);
        $firstCount = Event::count();
        $this->seed(CategoryEventsSeeder::class);

        $this->assertSame($firstCount, Event::count());

        foreach (Category::all() as $category) {
            $this->assertGreaterThanOrEqual(
                3,
                Event::query()
                    ->where('category_id', $category->id)
                    ->where('status', 'aprovado')
                    ->whereDate('event_date', '>=', today())
                    ->count(),
            );
        }
    }
}
