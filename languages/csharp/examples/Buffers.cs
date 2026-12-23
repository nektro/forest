// Lower-level code: unsafe, spans, operators, function pointers.
#nullable enable
using System.Numerics;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;

namespace Shop.Buffers
{
    [StructLayout(LayoutKind.Sequential, Pack = 1)]
    internal unsafe struct Header
    {
        public fixed byte Magic[4];
        public uint Length;
        public delegate* unmanaged[Cdecl]<void*, int, void> Release;
    }

    public readonly struct Vector2<T>(T x, T y) : IEquatable<Vector2<T>>
        where T : struct, INumber<T>
    {
        public T X { get; init; } = x;
        public T Y { get; init; } = y;

        public static Vector2<T> operator +(Vector2<T> a, Vector2<T> b) => new(a.X + b.X, a.Y + b.Y);
        public static bool operator ==(Vector2<T> a, Vector2<T> b) => a.Equals(b);
        public static bool operator !=(Vector2<T> a, Vector2<T> b) => !(a == b);

        public bool Equals(Vector2<T> other) => X == other.X && Y == other.Y;
        public override bool Equals(object? obj) => obj is Vector2<T> other && Equals(other);
        public override int GetHashCode() => HashCode.Combine(X, Y);
        public void Deconstruct(out T x, out T y) => (x, y) = (X, Y);
    }

    public static partial class Checksum
    {
        private static ReadOnlySpan<byte> Magic => "FRST"u8;

        [LibraryImport("libc", EntryPoint = "memcmp")]
        private static unsafe partial int Compare(void* a, void* b, nuint length);

        [MethodImpl(MethodImplOptions.AggressiveInlining)]
        public static uint Rotate(uint value, int by) => (value << by) | (value >>> (32 - by));

        public static unsafe uint Compute(ReadOnlySpan<byte> data)
        {
            uint hash = 0x811C_9DC5;
            Span<uint> lanes = stackalloc uint[4] { 1, 2, 3, 4 };

            fixed (byte* start = data)
            {
                for (byte* p = start, end = start + data.Length; p < end; p++)
                {
                    unchecked
                    {
                        hash = (hash ^ *p) * 0b0000_0001_0000_0000_0000_0001_1001_0011u;
                        lanes[(int)(hash & 3)] ^= Rotate(hash, 13);
                    }
                }
            }

            ref uint largest = ref lanes[0];
            foreach (ref var lane in lanes)
            {
                if (lane > largest)
                    largest = ref lane;
            }
            return hash + largest;
        }

        public static bool IsHeader(ReadOnlySpan<byte> data)
        {
            switch (data.Length)
            {
                case < 8:
                    return false;
                case var n when n % 2 == 1:
                    goto default;
                default:
                    return data[..4].SequenceEqual(Magic) && data[^1] != '\0';
            }
        }
    }
}
