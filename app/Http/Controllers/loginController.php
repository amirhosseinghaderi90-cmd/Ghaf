<?php

namespace App\Http\Controllers;

use App\Http\Requests\loginRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class loginController extends Controller
{
    public function loginVeiw(){

        return view('login');
    }
    public function login(loginRequest $request){

        $personal_code = $request->validated()['personal_code'];
        $password = $request->validated()['password'];
        $success = Auth::guard('web')->attempt(['personal_code' => $personal_code, 'password' => $password]);

        if($success){
            request()->session()->regenerate();
            return redirect()->intended('/');
        } else {
            return back()->withErrors(['email' => 'Invalid email or password'])->withInput();
        }
    }
}
