<!DOCTYPE html>
<html>
<head>

</head>
<body>
    <header>

    </header>
    <main>
        <form action="{{route('login')}}" method="post">
            @csrf
            <input type="text" name="personal_code" placeholder="personal_code" required autofocus max="" min="">
            <input type="password" name="password" placeholder="password" required>
            <button type="submit">login</button>
        </form>
    </main>
</body>
</html>
