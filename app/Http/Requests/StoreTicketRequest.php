<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use App\Models\Ticket;

class StoreTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
        'title'           => 'required|string|max:255',
        'description'     => 'nullable|string',
        'priority'     => 'required|string',
        'status'          => 'required|string|in:open,pending,closed',
        'initial_comment' => 'nullable|string',
        ];
    }
}
