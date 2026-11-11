<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\EventResource;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EventController extends Controller
{
    public function index(Request $request)
    {
        $query = Event::with('category');

        $user = $request->user();

        if ($user && ! $user->is_active) {
            $user = null;
        }

        if ($user?->role === 'organizador') {
            $query->where('organizer_id', $user->id);
        } elseif ($user?->role === 'curador') {
            $query->whereIn('status', ['pendente', 'aprovado', 'reprovado']);
        } elseif ($user?->role !== 'administrador') {
            $query->where('status', 'aprovado')->whereDate('event_date', '>=', today());
        }

        $query
            ->when($request->filled('search'), fn ($builder) => $builder->where('title', 'like', '%'.$request->string('search').'%'))
            ->when($request->filled('category'), fn ($builder) => $builder->where('category_id', $request->integer('category')))
            ->when($request->filled('date'), fn ($builder) => $builder->whereDate('event_date', $request->string('date')))
            ->orderBy('event_date')
            ->orderBy('event_time');

        return EventResource::collection($query->get());
    }

    public function show(Event $event): EventResource
    {
        abort_unless(
            $event->status === 'aprovado' && $event->event_date->greaterThanOrEqualTo(today()),
            404,
        );

        return new EventResource($event->load('category'));
    }

    public function store(Request $request): EventResource
    {
        $data = $this->validatedEventData($request);

        $event = Event::create([
            ...$data,
            'organizer_id' => $request->user()->id,
            'status' => 'pendente',
        ]);

        return new EventResource($event->load('category'));
    }

    public function update(Request $request, Event $event): EventResource
    {
        $user = $request->user();
        $isAdministrator = $user->role === 'administrador';

        abort_unless($isAdministrator || $event->organizer_id === $user->id, 403);
        abort_if(
            ! $isAdministrator && ! in_array($event->status, ['pendente', 'reprovado'], true),
            422,
            'Somente eventos pendentes ou reprovados podem ser editados.',
        );

        $event->update([
            ...$this->validatedEventData($request),
            ...(! $isAdministrator && $event->status === 'reprovado'
                ? ['status' => 'pendente', 'rejection_reason' => null, 'reviewer_id' => null]
                : []),
        ]);

        return new EventResource($event->load('category'));
    }

    public function destroy(Request $request, Event $event): JsonResponse
    {
        $user = $request->user();
        $isAdministrator = $user->role === 'administrador';

        abort_unless($isAdministrator || $event->organizer_id === $user->id, 403);
        abort_if(
            ! $isAdministrator && ! in_array($event->status, ['pendente', 'reprovado'], true),
            422,
            'Eventos aprovados só podem ser removidos por um administrador.',
        );

        $event->delete();

        return response()->json(['message' => 'Evento removido com sucesso.']);
    }

    public function decide(Request $request, Event $event): JsonResponse
    {
        abort_unless($event->status === 'pendente', 422, 'Este evento já foi analisado.');

        $data = $request->validate([
            'decision' => ['required', 'in:aprovado,reprovado'],
            'reason' => ['required_if:decision,reprovado', 'nullable', 'string', 'max:1000'],
        ]);

        $event->update([
            'status' => $data['decision'],
            'rejection_reason' => $data['decision'] === 'reprovado' ? $data['reason'] : null,
            'reviewer_id' => $request->user()->id,
        ]);

        return response()->json(['event' => new EventResource($event->load('category'))]);
    }

    private function validatedEventData(Request $request): array
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'description' => ['required', 'string', 'max:5000'],
            'date' => ['required', 'date', 'after_or_equal:today'],
            'time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:time'],
            'venue' => ['required', 'string', 'max:150'],
            'address' => ['required', 'string', 'max:255'],
            'image' => ['nullable', 'url', 'max:2048'],
            'images' => ['required_without:image', 'array', 'min:1'],
            'images.*' => ['required', 'url', 'max:2048'],
            'ticket_type' => ['required', 'in:gratuito,pago'],
            'ticket_price' => ['required_if:ticket_type,pago', 'nullable', 'numeric', 'min:0', 'max:99999999.99'],
        ]);

        $images = $data['images'] ?? [$data['image']];
        $ticketPrice = $data['ticket_type'] === 'pago' ? (float) $data['ticket_price'] : null;

        unset($data['date'], $data['time'], $data['end_time'], $data['image'], $data['images'], $data['ticket_price']);

        return [
            ...$data,
            'event_date' => $request->input('date'),
            'event_time' => $request->input('time'),
            'event_end_time' => $request->input('end_time'),
            'images' => $images,
            'image' => $images[0],
            'ticket_price' => $ticketPrice,
            'price' => $data['ticket_type'] === 'gratuito'
                ? 'Gratuito'
                : 'R$ '.number_format($ticketPrice, 2, ',', '.'),
        ];
    }
}
