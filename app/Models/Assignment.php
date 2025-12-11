<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;

class Assignment extends Model
{
    protected $fillable = [
        'ticket_id',
        'assigned_by',
        'assigned_to',
    ];

    public function ticket()
    {
        return $this->belongsTo(Ticket::class);
    }

    public function assignedBy()
    {
        return $this->belongsTo(User::class, 'assigned_by');
    }

    public function assignedTo()
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    /**
     * Convert snake_case to camelCase for JSON serialization
     */
    public function toArray(): array
    {
        $array = parent::toArray();
        
        // Convert snake_case keys to camelCase for frontend
        $camelCaseArray = [];
        foreach ($array as $key => $value) {
            $camelKey = str_replace('_', '', lcfirst(ucwords($key, '_')));
            // Handle nested relationships
            if (is_array($value) && isset($value['id'])) {
                $camelCaseArray[$camelKey] = $value;
            } else {
                $camelCaseArray[$camelKey] = $value;
            }
        }
        
        return $camelCaseArray;
    }
}
