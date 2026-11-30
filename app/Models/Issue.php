<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Issue extends Model
{
    protected $table = 'Issue';

    protected $fillable = [
        'user_id',
        'unit_id',
        'title',
        'description',
        'priority_level',
    ];

    public function user(){
        return $this->belongsTo(User::class, 'user_id');
    }

    public function organizationalUnit(){
        return $this->belongsTo(OrganizationalUnit::class, 'unit_id');
    }
}
