#include <iostream>
using namespace std;

int main()
{
    long long n;
    cout << "N = ";
    cin >> n;
    int numbers[n];

    for (int i = 0; i <n; i++)
    {
        cout << "a[" << i << "] = "; cin >> numbers[i];
    }
    int max = numbers[0];
    int dem = 0;
    for (int i = 0; i <n; i++)
    {
        if(max<numbers[i])
        max = numbers[i];
    }
    for (int i = 0; i <n; i++)
    {
        if(max==numbers[i])
        dem++;
    }
    cout << "Gia tri lon nhat cua A: " << max << endl;
    cout << "So phan tu co gia tri lon nhat: "<<dem << endl;
    return 0;
}
