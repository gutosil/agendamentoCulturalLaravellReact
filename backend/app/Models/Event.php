<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Event extends Model
{
    protected $fillable = [
        'organizer_id',
        'category_id',
        'reviewer_id',
        'title',
        'description',
        'event_date',
        'event_time',
        'event_end_time',
        'venue',
        'address',
        'image',
        'images',
        'price',
        'ticket_type',
        'ticket_price',
        'status',
        'rejection_reason',
    ];

    protected function casts(): array
    {
        return [
            'event_date' => 'date:Y-m-d',
            'images' => 'array',
            'ticket_price' => 'decimal:2',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function organizer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'organizer_id');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewer_id');
    }
}
