<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMenuItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'category_id' => ['required', 'integer'],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'price_da' => ['required', 'integer', 'min:1'],
            'image' => ['nullable', 'image', 'max:5120'],
            'is_available' => ['nullable', 'boolean'],
        ];
    }
}