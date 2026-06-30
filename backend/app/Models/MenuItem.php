<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Stancl\Tenancy\Database\Concerns\BelongsToTenant;

class MenuItem extends Model
{
    use BelongsToTenant;

    protected $fillable = ['tenant_id', 'category_id', 'name', 'description', 'price_da', 'image_path', 'is_available'];

    protected $casts = [
        'is_available' => 'boolean',
    ];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }
}