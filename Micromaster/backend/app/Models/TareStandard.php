<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TareStandard extends Model
{
    use HasFactory;

    protected $table = 'tare_standards';

    protected $fillable = [
        'name',
        'weight_kg',
        'is_active',
    ];

    protected $casts = [
        'weight_kg' => 'decimal:3',
        'is_active' => 'boolean',
    ];
}
