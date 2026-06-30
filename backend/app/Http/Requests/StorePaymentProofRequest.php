<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePaymentProofRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'amount_da' => ['required', 'integer', 'min:1'],
            'transaction_date' => ['required', 'date', 'before_or_equal:today'],
            'proof_image' => ['required', 'image', 'max:5120'],
        ];
    }
}