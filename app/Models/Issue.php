<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Issue extends Model
{

    protected $table = 'Issue';

    public $timestamps = false;

    protected $fillable = [
        'user_id',
        'unit_id',
        'title',
        'description',
        'priority_level',
        'submitted_at',

    ];

    public function user(){
        return $this->belongsTo(User::class, 'user_id');
    }

    public function organizationalUnit(){
        return $this->belongsTo(OrganizationalUnit::class, 'unit_id');
    }
}
