<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SystemAlert extends Model
{
    use HasFactory;

    protected $fillable = [
        'type',
        'category',
        'severity',
        'title',
        'message',
        'affected_entity',
        'is_dismissed',
        'dismissed_by',
        'dismissed_at',
    ];

    protected $casts = [
        'is_dismissed' => 'boolean',
        'dismissed_at' => 'datetime',
    ];

    public function dismissedBy()
    {
        return $this->belongsTo(User::class, 'dismissed_by');
    }
}
