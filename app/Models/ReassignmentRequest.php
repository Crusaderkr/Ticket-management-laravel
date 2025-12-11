<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ReassignmentRequest extends Model
{
    protected $fillable = [
        'ticket_id',
        'requested_by',
        'requested_to',
        'reason',
        'status',
        'approved_by',
    ];

    public function ticket() {
        return $this->belongsTo(Ticket::class);
    }

    public function requester() {
        return $this->belongsTo(User::class, 'requested_by');
    }

    public function requestedUser() {
        return $this->belongsTo(User::class, 'requested_to');
    }

    public function approver() {
        return $this->belongsTo(User::class, 'approved_by');
    }
}
