<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EventResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'category_id' => $this->category_id,
            'category' => $this->whenLoaded('category', fn () => $this->category->name),
            'date' => $this->event_date?->format('Y-m-d'),
            'time' => substr((string) $this->event_time, 0, 5),
            'end_time' => $this->event_end_time ? substr((string) $this->event_end_time, 0, 5) : null,
            'venue' => $this->venue,
            'address' => $this->address,
            'image' => $this->image,
            'images' => $this->images ?? ($this->image ? [$this->image] : []),
            'price' => $this->price,
            'ticket_type' => $this->ticket_type,
            'ticket_price' => $this->ticket_price,
            'description' => $this->description,
            'status' => $this->status,
            'rejection_reason' => $this->rejection_reason,
            'organizer_id' => $this->organizer_id,
        ];
    }
}
