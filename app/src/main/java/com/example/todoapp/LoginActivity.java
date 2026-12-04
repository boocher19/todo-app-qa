package com.example.todoapp;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.EditText;
import android.widget.TextView;

public class LoginActivity extends Activity {

    private EditText username;
    private EditText password;
    private TextView errorMessage;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_login);

        username = findViewById(R.id.username);
        password = findViewById(R.id.password);
        errorMessage = findViewById(R.id.error_message);
        findViewById(R.id.login_button).setOnClickListener(v -> login());
    }

    private void login() {
        String name = username.getText().toString().trim();
        String pass = password.getText().toString();

        if (name.isEmpty() || pass.isEmpty()) {
            showError(R.string.error_empty);
        } else if (!name.equals(getString(R.string.test_username))
                || !pass.equals(getString(R.string.test_password))) {
            showError(R.string.error_invalid);
        } else {
            startActivity(new Intent(this, TodoActivity.class)
                    .putExtra(TodoActivity.EXTRA_USERNAME, name));
            finish();
        }
    }

    private void showError(int messageId) {
        errorMessage.setText(messageId);
        errorMessage.setVisibility(View.VISIBLE);
    }
}
