from django.contrib.auth import authenticate
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = (
            'id',
            'email',
            'first_name',
            'last_name',
            'full_name',
            'role',
            'is_active',
            'date_joined',
            'updated_at',
        )
        read_only_fields = fields


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')
        request = self.context.get('request')

        if not email or not password:
            raise serializers.ValidationError({'detail': 'Email and password are required.'})

        user = authenticate(request=request, email=email, password=password)
        if not user:
            raise AuthenticationFailed('Invalid email or password.')
        if not user.is_active:
            raise AuthenticationFailed('This account is inactive.')

        attrs['user'] = user
        return attrs

    def create_tokens(self, user):
        refresh = RefreshToken.for_user(user)
        return {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()

    default_error_messages = {
        'bad_token': 'Token is invalid or expired.',
        'token_not_found': 'Refresh token is required.',
    }

    def validate(self, attrs):
        refresh = attrs.get('refresh')
        if not refresh:
            self.fail('token_not_found')

        try:
            self.refresh_token = RefreshToken(refresh)
        except TokenError as exc:
            raise serializers.ValidationError({'detail': self.error_messages['bad_token']}) from exc
        return attrs

    def save(self, **kwargs):
        try:
            self.refresh_token.blacklist()
        except AttributeError:
            pass
        except Exception as exc:
            raise serializers.ValidationError({'detail': 'Unable to blacklist refresh token.'}) from exc
